import Foundation
import AVFoundation
import Vision

let args = CommandLine.arguments
guard args.count == 3, let chapter = Int(args[2]) else { exit(1) }
let asset = AVURLAsset(url: URL(fileURLWithPath: args[1]))
let gen = AVAssetImageGenerator(asset: asset)
gen.appliesPreferredTrackTransform = true
gen.requestedTimeToleranceBefore = .zero
gen.requestedTimeToleranceAfter = .zero
let duration = CMTimeGetSeconds(asset.duration)
guard duration.isFinite && duration > 0 && duration <= 7200 else { exit(2) }
let pattern = try! NSRegularExpression(pattern: #"(?<![0-9])([0-9]{1,3})\s*[:：]\s*([0-9]{1,3})(?![0-9])"#)
var hits: [(Double,Int)] = []
func readVerse(_ t: Double) -> Int? {
    autoreleasepool {
        guard let cg = try? gen.copyCGImage(at: CMTime(seconds:t, preferredTimescale:600), actualTime:nil),
              let crop = cg.cropping(to:CGRect(x:0,y:0,width:Double(cg.width)*0.32,height:Double(cg.height)*0.23)) else { return nil }
        let req = VNRecognizeTextRequest()
        req.recognitionLevel = .accurate
        req.usesLanguageCorrection = false
        guard (try? VNImageRequestHandler(cgImage:crop,options:[:]).perform([req])) != nil else { return nil }
        for observation in req.results ?? [] {
            for candidate in observation.topCandidates(3) {
                let s = candidate.string as NSString
                if let match = pattern.firstMatch(in:candidate.string,range:NSRange(location:0,length:s.length)),
                   Int(s.substring(with:match.range(at:1))) == chapter,
                   let verse = Int(s.substring(with:match.range(at:2))), verse > 0 && verse <= 176 {
                    return verse
                }
            }
        }
        return nil
    }
}
for t in stride(from:0.0,to:duration,by:2.0) {
    if let v = readVerse(t) { hits.append((t,v)) }
}
var starts: [String:Double] = [:]
var last = 0
for (t,v) in hits {
    if v > last {
        // Confirm against another sampled frame to reject isolated OCR errors.
        guard hits.contains(where: { $0.0 > t && $0.0 <= t+6 && $0.1 == v }) else { continue }
        var start = t
        if t >= 2 {
            for candidate in stride(from:t-1.5,through:t-0.5,by:0.5) {
                if readVerse(candidate) == v { start = candidate; break }
            }
        }
        starts[String(v)] = start
        last = v
    }
}
let result: [String:Any] = ["starts":starts,"duration":duration]
if let data = try? JSONSerialization.data(withJSONObject:result) { FileHandle.standardOutput.write(data) }
