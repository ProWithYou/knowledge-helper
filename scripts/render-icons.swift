import AppKit
import CoreGraphics
import Foundation

let output = CommandLine.arguments[1]
func drawIcon(_ size: Int, _ filename: String) throws {
 let space = CGColorSpaceCreateDeviceRGB()
 let ctx = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8, bytesPerRow: size * 4, space: space, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
 ctx.translateBy(x: 0, y: CGFloat(size)); ctx.scaleBy(x: CGFloat(size)/64, y: -CGFloat(size)/64)
 let bg = CGPath(roundedRect: CGRect(x: 1,y: 1,width: 62,height: 62), cornerWidth: 17, cornerHeight: 17, transform: nil)
 ctx.saveGState(); ctx.addPath(bg); ctx.clip()
 func color(_ r: CGFloat,_ g: CGFloat,_ b: CGFloat) -> CGColor { CGColor(red:r/255,green:g/255,blue:b/255,alpha:1) }
 let gradient = CGGradient(colorsSpace: space, colors: [color(130,121,245),color(66,57,158)] as CFArray, locations: [0,1])!
 ctx.drawLinearGradient(gradient, start: CGPoint(x:0,y:0), end: CGPoint(x:64,y:64), options: [])
 ctx.restoreGState()
 ctx.setStrokeColor(CGColor(gray:1,alpha:1)); ctx.setLineWidth(2.7); ctx.setLineCap(.round); ctx.setLineJoin(.round)
 ctx.strokeEllipse(in:CGRect(x:21,y:11,width:22,height:22))
 let p = CGMutablePath()
 p.move(to:CGPoint(x:21,y:22));p.addLine(to:CGPoint(x:43,y:22))
 p.move(to:CGPoint(x:32,y:11));p.addCurve(to:CGPoint(x:32,y:33),control1:CGPoint(x:18,y:19),control2:CGPoint(x:25,y:28))
 // Match the two meridians in the vector icon.
 p.move(to:CGPoint(x:32,y:11));p.addCurve(to:CGPoint(x:32,y:33),control1:CGPoint(x:39,y:17),control2:CGPoint(x:39,y:27))
 p.move(to:CGPoint(x:12,y:33));p.addCurve(to:CGPoint(x:32,y:38),control1:CGPoint(x:20,y:31),control2:CGPoint(x:27,y:33))
 p.addCurve(to:CGPoint(x:52,y:33),control1:CGPoint(x:37,y:33),control2:CGPoint(x:44,y:31))
 p.addLine(to:CGPoint(x:52,y:48));p.addCurve(to:CGPoint(x:32,y:53),control1:CGPoint(x:44,y:46),control2:CGPoint(x:37,y:48))
 p.addCurve(to:CGPoint(x:12,y:48),control1:CGPoint(x:27,y:48),control2:CGPoint(x:20,y:46))
 p.closeSubpath();p.move(to:CGPoint(x:32,y:38));p.addLine(to:CGPoint(x:32,y:53))
 ctx.addPath(p);ctx.strokePath()
 let image = NSBitmapImageRep(cgImage: ctx.makeImage()!)
 try image.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:output+"/"+filename))
}
for size in [32,180,192,512] { try drawIcon(size,"icon-\(size).png") }
