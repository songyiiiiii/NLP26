interface Props {
  src: string
  brightness?: number
  contrast?: number
  overlayOpacity?: number
}

export default function VideoBackground({
  src,
  brightness = 0.5,
  contrast = 1.15,
  overlayOpacity = 0.65,
}: Props) {
  return (
    <>
      <video
        autoPlay
        loop
        muted
        playsInline
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
          filter: `brightness(${brightness}) contrast(${contrast}) saturate(0.3)`,
        }}
      >
        <source src={src} type="video/mp4" />
      </video>
      <div style={{
        position: 'absolute',
        inset: 0,
        background: `rgba(10, 10, 15, ${overlayOpacity})`,
        zIndex: 1,
      }} />
    </>
  )
}