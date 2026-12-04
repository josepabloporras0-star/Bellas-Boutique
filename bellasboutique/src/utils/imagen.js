export function fotoDePerfil(archivo, lado = 256) {
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader()
    lector.onerror = () => rechazar(new Error('No se pudo leer el archivo.'))
    lector.onload = () => {
      const img = new Image()
      img.onerror = () => rechazar(new Error('El archivo no es una imagen válida.'))
      img.onload = () => {
        const corte = Math.min(img.width, img.height)
        const x = (img.width - corte) / 2
        const y = (img.height - corte) / 2
        const lienzo = document.createElement('canvas')
        lienzo.width = lado
        lienzo.height = lado
        const ctx = lienzo.getContext('2d')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, lado, lado)
        ctx.drawImage(img, x, y, corte, corte, 0, 0, lado, lado)
        resolver(lienzo.toDataURL('image/jpeg', 0.85))
      }
      img.src = lector.result
    }
    lector.readAsDataURL(archivo)
  })
}