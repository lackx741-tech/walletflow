import Vision
import AppKit
import Foundation

// Usage: ocr.swift <image> — prints one recognized text line per stdout line.
// Analyst tool: macOS Vision OCR, zero external deps.
guard CommandLine.arguments.count > 1 else {
    fputs("usage: ocr.swift <image>\n", stderr); exit(2)
}
let path = CommandLine.arguments[1]
guard let img = NSImage(contentsOfFile: path),
      let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
    fputs("cannot load image: \(path)\n", stderr); exit(1)
}
let req = VNRecognizeTextRequest()
req.recognitionLevel = .accurate
req.usesLanguageCorrection = true
req.minimumTextHeight = 0.008
let handler = VNImageRequestHandler(cgImage: cg, options: [:])
try handler.perform([req])
for obs in req.results ?? [] {
    if let top = obs.topCandidates(1).first {
        let s = top.string.trimmingCharacters(in: .whitespacesAndNewlines)
        if !s.isEmpty { print(s) }
    }
}
