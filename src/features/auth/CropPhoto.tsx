import { useEffect, useRef, useState } from 'react'
import Cropper, { type Area } from 'react-easy-crop'
import { Button } from '../../components/ui/Controls'
import { uploadPhoto } from '../../services/auth'

type Props = { file: { name: string; url: string }; cancel: () => void; save: (data: string) => void }

async function cropPhoto(url: string, area: Area) {
  const image = new Image()
  image.src = url
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = Math.min(512, area.width)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas unavailable')
  context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/png')
}

function ImageIcon() {
  return <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor">
    <rect x="2.5" y="4" width="15" height="12" rx="1" />
    <path d="m3 13 5-5 8 8m-4-4 2-2 3.5 3.5" />
    <circle cx="13" cy="7.5" r="1" fill="currentColor" stroke="none" />
  </svg>
}

export function CropPhoto({ file, cancel, save }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { url } = file
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1.5)
  const [side, setSide] = useState(0)
  const [area, setArea] = useState<Area>()
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(false)

  const areaRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const modal = dialog.current!
    modal.showModal()
    const ratio = Number(getComputedStyle(areaRef.current!).getPropertyValue("--crop-ratio"))
    const observer = new ResizeObserver(([entry]) => setSide(entry.contentRect.width * ratio))
    observer.observe(areaRef.current!)
    return () => { observer.disconnect(); modal.close() }
  }, [])

  async function upload() {
    if (!area || loading) return
    setLoading(true)
    try {
      const photo = await cropPhoto(url, area)
      if (await uploadPhoto(file.name)) save(photo)
      else setFailed(true)
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <dialog className="crop-dialog" ref={dialog} aria-labelledby="crop-title"
      onCancel={event => { event.preventDefault(); if (!loading) cancel() }}>
      <section className="flex flex-col gap-space-20">
        <h2 id="crop-title" className="text-type-17">{failed ? 'Upload failed' : 'Crop your photo'}</h2>
        <p className="text-type-18 text-secondary">
          {failed ? 'Check your connection and try again.' : 'For best results, use a PNG or JPG image at least 300 × 300px.'}
        </p>
        <div ref={areaRef} className="crop-area">
          {failed ? <div className="failed-preview" role="alert">
            <span><img src="/auth/warning.svg" alt="" /></span>
            <p className="text-type-19">Upload failed</p>
          </div> : side > 0 && <Cropper image={url} crop={crop} zoom={zoom} aspect={1} cropShape="round"
            cropSize={{ width: side, height: side }} objectFit="cover"
            showGrid={false} onCropChange={setCrop} onZoomChange={setZoom}
            onCropComplete={(_, pixels) => setArea(pixels)} />}
        </div>
        {!failed && <div className="zoom-control">
          <ImageIcon />
          <input type="range" min="1" max="3" step="0.01" aria-label="Zoom" className="w-full"
            value={zoom} onChange={event => setZoom(Number(event.target.value))} />
          <ImageIcon />
        </div>}
        <div className="crop-actions">
          <Button className="social" type="button" disabled={loading} onClick={cancel}>Cancel</Button>
          <Button type="button" disabled={!area} loading={loading} onClick={upload}>
            {failed ? 'Try Again' : 'Save Photo'}
          </Button>
        </div>
      </section>
    </dialog>
  )
}
