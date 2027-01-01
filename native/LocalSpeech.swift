import Foundation
import Speech
import AVFoundation

let arguments = CommandLine.arguments
func respond(_ value: [String: Any]) {
    if let data = try? JSONSerialization.data(withJSONObject: value),
       let line = String(data: data, encoding: .utf8) {
        print(line)
    }
    fflush(stdout)
    exit(0)
}
func fail(_ message: String) -> Never {
    respond(["error": message])
    exit(1)
}
guard arguments.count == 3 else { fail("파일과 언어가 필요합니다.") }
let fileURL = URL(fileURLWithPath: arguments[1])
let locale = Locale(identifier: arguments[2])
let recognizer = SFSpeechRecognizer(locale: locale)
guard let recognizer = recognizer else {
    fail("이 언어의 macOS 음성 인식을 사용할 수 없습니다.")
}
var retainedTask: SFSpeechRecognitionTask?
var results: [[String: Any]] = []
var tempDirectory: URL?
var chunks: [(URL, Double, Double, Double)] = []
do {
    let source = try AVAudioFile(forReading: fileURL)
    let format = source.processingFormat
    let rate = format.sampleRate
    guard rate > 0 else { fail("음성 형식 오류") }
    let total = Double(source.length) / rate
    guard total > 0 && total <= 7200 else { fail("음성 길이는 2시간 이하여야 합니다.") }
    let dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
    try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
    tempDirectory = dir
    var coreStart = 0.0
    var index = 0
    while coreStart < total {
        let coreEnd = min(total, coreStart + 38)
        let start = max(0, coreStart - 1.5)
        let end = min(total, coreEnd + 1.5)
        let outputURL = dir.appendingPathComponent("\(index).caf")
        do {
            let output = try AVAudioFile(forWriting: outputURL, settings: format.settings)
            source.framePosition = AVAudioFramePosition(start * rate)
            var remaining = AVAudioFramePosition((end - start) * rate)
            guard let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: 32768) else { fail("음성 버퍼 오류") }
            while remaining > 0 {
                let count = AVAudioFrameCount(min(remaining, 32768))
                try source.read(into: buffer, frameCount: count)
                if buffer.frameLength == 0 { break }
                try output.write(from: buffer)
                remaining -= AVAudioFramePosition(buffer.frameLength)
            }
        }
        chunks.append((outputURL, start, coreStart, coreEnd))
        coreStart = coreEnd
        index += 1
    }
} catch { fail("음성 파일을 읽지 못했습니다: \(error.localizedDescription)") }

func runChunk(_ index: Int) {
    if index >= chunks.count {
        if let dir = tempDirectory { try? FileManager.default.removeItem(at: dir) }
        respond(["segments": results])
    }
    let chunk = chunks[index]
    let request = SFSpeechURLRecognitionRequest(url: chunk.0)
    request.requiresOnDeviceRecognition = true
    request.shouldReportPartialResults = false
    request.taskHint = .dictation
    retainedTask = recognizer.recognitionTask(with: request) { result, error in
        if let error = error {
            if let dir = tempDirectory { try? FileManager.default.removeItem(at: dir) }
            fail("기기 내 인식 실패: \(error.localizedDescription)")
        }
        guard let result = result, result.isFinal else { return }
        for segment in result.bestTranscription.segments {
            let start = chunk.1 + segment.timestamp
            let end = start + segment.duration
            let mid = (start + end) / 2
            if mid >= chunk.2 && mid < chunk.3 {
                results.append(["text": segment.substring, "start": start, "end": end])
            }
        }
        retainedTask = nil
        DispatchQueue.main.async { runChunk(index + 1) }
    }
}
SFSpeechRecognizer.requestAuthorization { status in
    DispatchQueue.main.async {
        guard status == .authorized else { fail("macOS 음성 인식 권한이 필요합니다.") }
        guard recognizer.supportsOnDeviceRecognition else {
            fail("이 언어의 기기 내 음성 인식이 지원되지 않거나 언어 자산을 사용할 수 없습니다. macOS 받아쓰기 설정에서 해당 언어를 확인하세요.")
        }
        guard recognizer.isAvailable else { fail("macOS 기기 음성 인식이 현재 사용 불가능합니다.") }
        runChunk(0)
    }
}
RunLoop.main.run()
