// OmniAi's standalone macOS hotkey helper. No Electron or DSH internals.
// JSONL stdin/stdout is its only control channel; all native work runs on main.
import Foundation
import AppKit
import Carbon
import Darwin

private let helperVersion = "0.1.0"
private let hotKeySignature: OSType = 0x44534857 // DSHW
private let allowedModifiers = UInt32(cmdKey | optionKey | controlKey | shiftKey)
private let requiredModifiers = UInt32(cmdKey | optionKey | controlKey)

struct Options {
    var bundleID = "com.deepseek.dsh"
    var ownerPID: pid_t?
    var probe = false

    static func parse(_ args: [String]) throws -> Options {
        var options = Options()
        var index = 0
        while index < args.count {
            let arg = args[index]
            switch arg {
            case "--probe": options.probe = true
            case "--bundle-id":
                index += 1
                guard index < args.count, !args[index].isEmpty,
                      args[index].utf8.count <= 255,
                      args[index].range(of: #"^[A-Za-z0-9][A-Za-z0-9.\-]+$"#, options: .regularExpression) != nil else {
                    throw HelperError("invalid-arguments", "--bundle-id requires a valid application bundle identifier")
                }
                options.bundleID = args[index]
            case "--owner-pid":
                index += 1
                guard index < args.count, let pid = Int32(args[index]), pid > 1 else {
                    throw HelperError("invalid-arguments", "--owner-pid requires a Desktop application PID greater than 1")
                }
                options.ownerPID = pid
            default: throw HelperError("invalid-arguments", "Unknown argument: \(arg)")
            }
            index += 1
        }
        return options
    }
}

struct HelperError: Error {
    let code: String
    let message: String
    let osStatus: OSStatus?
    init(_ code: String, _ message: String, osStatus: OSStatus? = nil) {
        self.code = code; self.message = message; self.osStatus = osStatus
    }
}

// A lost output pipe must not kill the helper before native registrations clean up.
signal(SIGPIPE, SIG_IGN)
func output(_ value: [String: Any]) {
    guard JSONSerialization.isValidJSONObject(value),
          let data = try? JSONSerialization.data(withJSONObject: value, options: [.sortedKeys]),
          var bytes = String(data: data, encoding: .utf8)?.data(using: .utf8) else { return }
    bytes.append(0x0a)
    bytes.withUnsafeBytes { buffer in
        guard let address = buffer.baseAddress else { return }
        var written = 0
        while written < buffer.count {
            let result = Darwin.write(STDOUT_FILENO, address.advanced(by: written), buffer.count - written)
            if result > 0 { written += result }
            else if result < 0 && errno == EINTR { continue }
            else { break }
        }
    }
}

func appFacts(_ app: NSRunningApplication) -> [String: Any] {
    ["pid": Int(app.processIdentifier), "bundleId": app.bundleIdentifier ?? "",
     "active": app.isActive, "hidden": app.isHidden, "terminated": app.isTerminated]
}
func environment(_ options: Options) -> [String: Any] {
    #if arch(arm64)
    let architecture = "arm64"
    #elseif arch(x86_64)
    let architecture = "x86_64"
    #else
    let architecture = "unknown"
    #endif
    return ["version": helperVersion, "platform": "darwin", "architecture": architecture,
            "osVersion": ProcessInfo.processInfo.operatingSystemVersionString,
            "helperPid": Int(getpid()), "bundleId": options.bundleID,
            "ownerPid": options.ownerPID.map { Int($0) } as Any? ?? NSNull(),
            "applications": NSRunningApplication.runningApplications(withBundleIdentifier: options.bundleID)
                .filter { !$0.isTerminated }.map(appFacts)]
}

private func jsonInteger(_ value: Any?, name: String, max: UInt32) throws -> UInt32 {
    guard let number = value as? NSNumber, CFGetTypeID(number) != CFBooleanGetTypeID(),
          number.doubleValue.isFinite, number.doubleValue.rounded(.towardZero) == number.doubleValue,
          number.doubleValue >= 0, number.doubleValue <= Double(max) else {
        throw HelperError("invalid-configuration", "\(name) must be an unsigned integer no greater than \(max)")
    }
    return number.uint32Value
}

final class HotkeyHelper {
    let options: Options
    var eventHandler: EventHandlerRef?
    var reference: EventHotKeyRef?
    var keyCode: UInt32?
    var modifiers: UInt32?
    var hotKeyID: UInt32 = 0
    var nextHotKeyID: UInt32 = 1
    var held = false
    var enabled = false
    var lastError: HelperError?
    var stopped = false
    var owner: NSRunningApplication?
    var ownerTimer: Timer?
    var workspaceObserver: NSObjectProtocol?
    var signalSources: [DispatchSourceSignal] = []

    init(_ options: Options) { self.options = options }

    func status() -> [String: Any] {
        var value: [String: Any] = ["enabled": enabled, "registered": reference != nil,
            "keyCode": keyCode.map { Int($0) } as Any? ?? NSNull(),
            "modifiers": modifiers.map { Int($0) } as Any? ?? NSNull(),
            "bundleId": options.bundleID, "helperPid": Int(getpid()),
            "ownerPid": options.ownerPID.map { Int($0) } as Any? ?? NSNull()]
        if let error = lastError {
            value["error"] = error.message; value["errorCode"] = error.code
            if let code = error.osStatus { value["osStatus"] = Int(code) }
        }
        return value
    }
    func state(reason: String? = nil) {
        var value = status(); value["event"] = "state"
        if let reason = reason { value["reason"] = reason }
        output(value)
    }
    func reply(_ id: Any, ok: Bool, extra: [String: Any] = [:]) {
        var value = status(); value["id"] = id; value["ok"] = ok
        for (key, item) in extra { value[key] = item }
        output(value)
    }
    func fail(_ id: Any?, _ error: HelperError) {
        lastError = error
        if let id = id { reply(id, ok: false) }
        state()
    }

    func start() throws {
        if let pid = options.ownerPID {
            guard let running = NSRunningApplication(processIdentifier: pid),
                  !running.isTerminated, running.bundleIdentifier == options.bundleID else {
                throw HelperError("invalid-owner", "owner PID must identify a running \(options.bundleID) Desktop application")
            }
            owner = running
            // Keep the original NSRunningApplication identity; a recycled PID is not a new owner.
            let timer = Timer(timeInterval: 0.5, repeats: true) { [weak self] _ in
                guard let self = self else { return }
                if self.owner?.isTerminated != false { self.shutdown(reason: "owner-exited") }
            }
            ownerTimer = timer
            RunLoop.main.add(timer, forMode: .common)
            workspaceObserver = NSWorkspace.shared.notificationCenter.addObserver(
                forName: NSWorkspace.didTerminateApplicationNotification, object: nil, queue: .main
            ) { [weak self] notice in
                guard let self = self, let app = notice.userInfo?[NSWorkspace.applicationUserInfoKey] as? NSRunningApplication,
                      app.processIdentifier == pid else { return }
                self.shutdown(reason: "owner-exited")
            }
        }
        var types = [EventTypeSpec(eventClass: OSType(kEventClassKeyboard), eventKind: UInt32(kEventHotKeyPressed)),
                     EventTypeSpec(eventClass: OSType(kEventClassKeyboard), eventKind: UInt32(kEventHotKeyReleased))]
        let result = InstallEventHandler(GetApplicationEventTarget(), { _, event, pointer -> OSStatus in
            guard let event = event, let pointer = pointer else { return OSStatus(eventNotHandledErr) }
            let helper = Unmanaged<HotkeyHelper>.fromOpaque(pointer).takeUnretainedValue()
            return helper.hotKey(event)
        }, types.count, &types, Unmanaged.passUnretained(self).toOpaque(), &eventHandler)
        guard result == noErr else {
            throw HelperError("handler-failed", "InstallEventHandler failed (OSStatus \(result))", osStatus: result)
        }
        for code in [SIGTERM, SIGINT, SIGHUP] {
            signal(code, SIG_IGN)
            let source = DispatchSource.makeSignalSource(signal: code, queue: .main)
            source.setEventHandler { [weak self] in self?.shutdown(reason: "signal") }
            source.resume(); signalSources.append(source)
        }
        state(reason: "started")
    }

    func hotKey(_ event: EventRef) -> OSStatus {
        var id = EventHotKeyID()
        let result = GetEventParameter(event, EventParamName(kEventParamDirectObject), EventParamType(typeEventHotKeyID),
                                       nil, MemoryLayout<EventHotKeyID>.size, nil, &id)
        guard result == noErr, id.signature == hotKeySignature, id.id == hotKeyID, reference != nil else {
            return OSStatus(eventNotHandledErr)
        }
        if GetEventKind(event) == UInt32(kEventHotKeyReleased) { held = false; return noErr }
        if held { return noErr }
        held = true
        toggle(id: nil)
        return noErr
    }

    func configure(_ request: [String: Any], id: Any) throws {
        guard let flag = request["enabled"] as? NSNumber, CFGetTypeID(flag) == CFBooleanGetTypeID() else {
            throw HelperError("invalid-configuration", "enabled must be a JSON boolean")
        }
        if !flag.boolValue {
            if let old = reference {
                let result = UnregisterEventHotKey(old)
                guard result == noErr else {
                    throw HelperError("unregister-failed", "UnregisterEventHotKey failed (OSStatus \(result))", osStatus: result)
                }
            }
            reference = nil; enabled = false; held = false; lastError = nil
            reply(id, ok: true); state(); return
        }
        let code = try jsonInteger(request["keyCode"], name: "keyCode", max: 127)
        let flags = try jsonInteger(request["modifiers"], name: "modifiers", max: UInt32.max)
        guard flags & requiredModifiers != 0, flags & ~allowedModifiers == 0 else {
            throw HelperError("invalid-configuration", "modifiers must include Command, Option or Control and contain only Carbon Command/Option/Control/Shift flags")
        }
        if reference != nil && keyCode == code && modifiers == flags {
            enabled = true; lastError = nil
            reply(id, ok: true); state(); return
        }
        var newReference: EventHotKeyRef?
        let newID = nextHotKeyID
        nextHotKeyID = nextHotKeyID == UInt32.max ? 1 : nextHotKeyID + 1
        let result = RegisterEventHotKey(code, flags, EventHotKeyID(signature: hotKeySignature, id: newID),
                                         GetApplicationEventTarget(), OptionBits(kEventHotKeyExclusive), &newReference)
        guard result == noErr, let registered = newReference else {
            throw HelperError("register-failed", "RegisterEventHotKey exclusive registration failed (OSStatus \(result)); previous binding preserved", osStatus: result)
        }
        // Do not release the working old binding until the new one has registered.
        if let old = reference {
            let result = UnregisterEventHotKey(old)
            if result != noErr {
                UnregisterEventHotKey(registered)
                throw HelperError("unregister-failed", "Could not release previous hotkey (OSStatus \(result)); previous binding preserved", osStatus: result)
            }
        }
        reference = registered; hotKeyID = newID; keyCode = code; modifiers = flags
        enabled = true; held = false; lastError = nil
        reply(id, ok: true); state()
    }

    func target() throws -> NSRunningApplication {
        if let owner = owner {
            guard !owner.isTerminated else { throw HelperError("target-not-running", "DSH Desktop has exited") }
            return owner
        }
        let apps = NSRunningApplication.runningApplications(withBundleIdentifier: options.bundleID).filter { !$0.isTerminated }
        guard apps.count == 1, let app = apps.first else {
            throw HelperError("ambiguous-target", "Expected one running \(options.bundleID) application; found \(apps.count). Pass its owner PID.")
        }
        return app
    }

    func toggle(id: Any?) {
        do {
            let app = try target()
            if app.isActive {
                guard app.hide() else { throw HelperError("hide-failed", "macOS did not accept the application hide request") }
                lastError = nil
                if let id = id { reply(id, ok: true, extra: ["operation": "hide", "requested": true, "targetPid": Int(app.processIdentifier)]) }
                state(reason: "hide-requested")
            } else {
                guard let bundleURL = app.bundleURL, let url = URL(string: "dsh://open") else {
                    throw HelperError("open-failed", "Target application URL is unavailable")
                }
                let configuration = NSWorkspace.OpenConfiguration()
                configuration.activates = true
                configuration.createsNewApplicationInstance = false
                NSWorkspace.shared.open([url], withApplicationAt: bundleURL, configuration: configuration) { [weak self] _, error in
                    DispatchQueue.main.async {
                        guard let self = self, !self.stopped else { return }
                        if let error = error { self.fail(id, HelperError("open-failed", error.localizedDescription)); return }
                        self.lastError = nil
                        if let id = id { self.reply(id, ok: true, extra: ["operation": "show", "requested": true, "targetPid": Int(app.processIdentifier)]) }
                        self.state(reason: "show-requested")
                    }
                }
            }
        } catch let error as HelperError { fail(id, error) }
        catch { fail(id, HelperError("toggle-failed", error.localizedDescription)) }
    }

    func receive(_ line: String) {
        guard !stopped else { return }
        var id: Any = NSNull()
        do {
            guard line.utf8.count <= 65536, let data = line.data(using: .utf8),
                  let request = try JSONSerialization.jsonObject(with: data) as? [String: Any] else {
                throw HelperError("invalid-request", "Expected one JSON object per line, no larger than 64 KiB")
            }
            id = request["id"] ?? NSNull()
            guard let action = request["action"] as? String else { throw HelperError("invalid-request", "action is required") }
            switch action {
            case "configure": try configure(request, id: id)
            case "status": reply(id, ok: true)
            case "toggle": toggle(id: id)
            case "quit": reply(id, ok: true); shutdown(reason: "quit")
            default: throw HelperError("invalid-request", "Unknown action: \(action)")
            }
        } catch let error as HelperError { fail(id, error) }
        catch { fail(id, HelperError("invalid-json", error.localizedDescription)) }
    }

    func shutdown(reason: String) -> Never {
        stopped = true
        if let reference = reference { UnregisterEventHotKey(reference) }
        reference = nil; enabled = false; held = false
        if let eventHandler = eventHandler { RemoveEventHandler(eventHandler) }
        eventHandler = nil
        ownerTimer?.invalidate(); ownerTimer = nil
        if let observer = workspaceObserver { NSWorkspace.shared.notificationCenter.removeObserver(observer) }
        workspaceObserver = nil
        state(reason: reason)
        Darwin.exit(EXIT_SUCCESS)
    }
}

var options: Options

do { options = try Options.parse(Array(CommandLine.arguments.dropFirst())) }
catch let error as HelperError {
    output(["ok": false, "errorCode": error.code, "error": error.message]); Darwin.exit(EX_USAGE)
} catch {
    output(["ok": false, "error": error.localizedDescription]); Darwin.exit(EX_USAGE)
}
if options.probe {
    var facts = environment(options); facts["ok"] = true; facts["mode"] = "probe"
    output(facts); Darwin.exit(EXIT_SUCCESS)
}
let application = NSApplication.shared
application.setActivationPolicy(.prohibited)
let helper = HotkeyHelper(options)
do { try helper.start() }
catch let error as HelperError {
    var facts = helper.status(); facts["event"] = "state"; facts["ok"] = false
    facts["errorCode"] = error.code; facts["error"] = error.message
    if let result = error.osStatus { facts["osStatus"] = Int(result) }
    output(facts); Darwin.exit(EX_UNAVAILABLE)
} catch {
    output(["event": "state", "ok": false, "enabled": false, "registered": false, "error": error.localizedDescription])
    Darwin.exit(EX_UNAVAILABLE)
}
DispatchQueue.global(qos: .utility).async {
    while let line = readLine(strippingNewline: true) {
        DispatchQueue.main.async { helper.receive(line) }
    }
    DispatchQueue.main.async { helper.shutdown(reason: "stdin-eof") }
}
application.run()
