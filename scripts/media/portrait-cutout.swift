// V2 · Mídia — remoção de fundo local (Vision, macOS 14+). direcao-v2.md §2.2.
// Uso: swift scripts/media/portrait-cutout.swift <entrada.jpg> <saida-mask.png> [x y]
// Gera a máscara (L 8-bit, tamanho da foto) só da instância que contém o ponto do rosto.
import Foundation
import Vision
import CoreImage
import ImageIO
import UniformTypeIdentifiers

let a = CommandLine.arguments
guard a.count >= 3 else { print("uso: portrait-cutout.swift in.jpg out-mask.png [x y]"); exit(2) }
let px = a.count >= 5 ? Int(a[3])! : 333
let py = a.count >= 5 ? Int(a[4])! : 430

guard let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, nil),
      let cg = CGImageSourceCreateImageAtIndex(src, 0, nil) else { print("não abriu a foto"); exit(1) }
let W = cg.width, H = cg.height

let req = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(cgImage: cg, options: [:])
try handler.perform([req])
guard let obs = req.results?.first else { print("sem instâncias"); exit(1) }

// Mapa de instâncias (0 = fundo) em resolução do buffer; amostra no ponto do rosto.
let map = obs.instanceMask
CVPixelBufferLockBaseAddress(map, .readOnly)
let mw = CVPixelBufferGetWidth(map), mh = CVPixelBufferGetHeight(map)
let base = CVPixelBufferGetBaseAddress(map)!
let bpr = CVPixelBufferGetBytesPerRow(map)
let sx = min(mw - 1, px * mw / W), sy = min(mh - 1, py * mh / H)
let label = base.load(fromByteOffset: sy * bpr + sx, as: UInt8.self)
var counts: [UInt8: Int] = [:]
for y in 0..<mh { for x in 0..<mw { counts[base.load(fromByteOffset: y * bpr + x, as: UInt8.self), default: 0] += 1 } }
CVPixelBufferUnlockBaseAddress(map, .readOnly)
FileHandle.standardError.write("instâncias: \(obs.allInstances.sorted()) · rótulo no ponto (\(px),\(py)): \(label) · contagem \(counts.sorted{$0.key<$1.key})\n".data(using: .utf8)!)
guard label != 0 else { print("o ponto do rosto caiu no fundo"); exit(1) }

let maskBuf = try obs.generateScaledMaskForImage(forInstances: IndexSet(integer: Int(label)), from: handler)
let ci = CIImage(cvPixelBuffer: maskBuf)
let ctx = CIContext()
let cs = CGColorSpaceCreateDeviceGray()
guard let outCG = ctx.createCGImage(ci, from: ci.extent, format: .L8, colorSpace: cs) else { print("falha ao renderizar"); exit(1) }
let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[2]) as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(dest, outCG, nil)
guard CGImageDestinationFinalize(dest) else { print("falha ao gravar"); exit(1) }
print("máscara \(outCG.width)x\(outCG.height) (foto \(W)x\(H))")
