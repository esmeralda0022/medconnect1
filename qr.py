import qrcode

url = "https://hbzzx-103-252-165-37.free.pinggy.net/"

img = qrcode.make(url)
img.save("qrcode.png")

print("QR code saved as qrcode.png")