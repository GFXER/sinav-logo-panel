import Foundation; import PDFKit
// pdfsplit in.pdf page out.pdf
let a=CommandLine.arguments; let d=PDFDocument(url:URL(fileURLWithPath:a[1]))!
let n=PDFDocument(); n.insert(d.page(at:Int(a[2])!-1)!, at:0); print(n.write(to:URL(fileURLWithPath:a[3])))
