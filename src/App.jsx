import React, { Suspense, useState, useRef, useEffect, useMemo } from 'react'
import { Canvas, useThree, useFrame } from '@react-three/fiber'
import { 
  OrbitControls, Float, Stars, useTexture, Html, 
  PerspectiveCamera, MeshReflectorMaterial, Sparkles, useProgress,
  Environment, Text
} from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Volume2, VolumeX, Sparkles as SparkleIcon } from 'lucide-react'
import * as THREE from 'three'

// --- KONFIGURASI DATA ---
const musikRafika = "/musik.mp3";
const galleryData = [
  { 
    url: "/foto1.jpg", 
    quote: "Setiap senyummu adalah alasan hariku menjadi jauh lebih indah.",
    color: "#ff69b4" 
  },
  { 
    url: "/foto2.jpg", 
    quote: "Dalam diam pun, pesonamu selalu punya cara untuk bercerita.",
    color: "#ffffff"
  },
  { 
    url: "/foto3.jpg", 
    quote: "Terima kasih sudah menjadi bagian paling berharga dalam hidupku.",
    color: "#ffb6c1"
  }
];

// --- PRELOAD TEXTURES ---
galleryData.forEach((item) => useTexture.preload(item.url));

function Loader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div className="flex flex-col items-center w-64">
        <div className="text-pink-500 font-bold uppercase tracking-[0.5em] text-[10px] mb-2">
          Memuat Kenangan {progress.toFixed(0)}%
        </div>
        <div className="w-full h-[1px] bg-white/10 overflow-hidden">
          <motion.div 
            className="h-full bg-pink-600" 
            initial={{ width: 0 }} 
            animate={{ width: `${progress}%` }} 
          />
        </div>
      </div>
    </Html>
  )
}

function PhotoFrame({ url, active }) {
  const texture = useTexture(url)
  const { viewport } = useThree()
  
  // Responsivitas Frame
  const isMobile = viewport.width < 5
  const width = isMobile ? viewport.width * 0.75 : 3.8
  const height = isMobile ? width * 1.3 : 5

  return (
    <group>
      {/* Glow Effect di belakang foto */}
      <pointLight position={[0, 0, 0.5]} distance={3} intensity={active ? 2 : 0} color="#ff69b4" />
      
      {/* Frame Putih (Backing) */}
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[width + 0.15, height + 0.15]} />
        <meshBasicMaterial color="white" transparent opacity={0.9} />
      </mesh>

      {/* Foto Utama */}
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial 
          map={texture} 
          side={THREE.DoubleSide} 
          roughness={0.1}
          metalness={0.2}
        />
      </mesh>
    </group>
  )
}

function Scene({ photoIndex }) {
  return (
    <>
      <color attach="background" args={['#020202']} />
      <fog attach="fog" args={['#020202', 5, 15]} />
      
      <Stars radius={100} depth={50} count={7000} factor={4} fade speed={1.5} />
      <ambientLight intensity={0.5} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} color="#ff69b4" castShadow />

      <Float speed={2.5} rotationIntensity={0.3} floatIntensity={0.5}>
        <AnimatePresence mode="wait">
          <PhotoFrame key={photoIndex} url={galleryData[photoIndex].url} active={true} />
        </AnimatePresence>
        <Sparkles count={60} scale={6} size={2} speed={0.4} color="#ff69b4" />
      </Float>

      {/* Lantai Refleksi Mewah */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.5, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <MeshReflectorMaterial
          blur={[300, 100]}
          resolution={1024}
          mixBlur={1}
          mixStrength={50}
          roughness={1}
          depthScale={1.2}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#080808"
          metalness={0.5}
        />
      </mesh>
    </>
  )
}

export default function App() {
  const [started, setStarted] = useState(false)
  const [muted, setMuted] = useState(true)
  const [photoIndex, setPhotoIndex] = useState(0)
  const audioRef = useRef(null)

  useEffect(() => {
    if (started) {
      const interval = setInterval(() => {
        setPhotoIndex((prev) => (prev + 1) % galleryData.length)
      }, 7000);
      return () => clearInterval(interval);
    }
  }, [started]);

  const handleStart = () => {
    setStarted(true)
    if (audioRef.current) {
      audioRef.current.play().catch(() => console.log("Audio waiting for user interaction"));
    }
  }

  const toggleMusic = () => {
    if (audioRef.current) {
      const nextMuted = !muted;
      setMuted(nextMuted);
      audioRef.current.muted = nextMuted;
      if (!nextMuted) audioRef.current.play();
    }
  }

  return (
    <div className="h-screen w-full bg-[#020202] text-white overflow-hidden font-sans select-none">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,400;1,600&family=Inter:wght@300;400;600&display=swap');
        .font-serif { font-family: 'Playfair Display', serif; }
        .font-sans { font-family: 'Inter', sans-serif; }
      `}</style>

      {/* ENTRY SCREEN */}
      <AnimatePresence>
        {!started && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] bg-black flex items-center justify-center"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.5 }}
              className="text-center p-6"
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
              >
                <Heart size={50} className="mx-auto text-pink-600 mb-8 fill-pink-600/10" />
              </motion.div>
              <h1 className="text-6xl md:text-8xl font-serif italic mb-4 tracking-tight">Rafika Dhea</h1>
              <p className="text-white/40 uppercase tracking-[0.6em] text-[10px] mb-12">Private Memory Archive</p>
              
              <button 
                onClick={handleStart} 
                className="group relative px-16 py-5 overflow-hidden border border-white/20 transition-all hover:border-pink-500"
              >
                <div className="absolute inset-0 bg-pink-600 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                <span className="relative text-[11px] font-bold uppercase tracking-[0.4em] group-hover:text-white transition-colors">
                  Buka Hadiah
                </span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT */}
      {started && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2 }} className="h-full w-full">
          
          {/* HUD UI */}
          <header className="fixed top-0 left-0 w-full z-50 p-8 flex justify-between items-start pointer-events-none">
            <div>
              <p className="text-[10px] tracking-[0.5em] font-bold uppercase opacity-40">Special Edition</p>
              <h2 className="text-lg font-serif italic text-pink-500">For You, My Love</h2>
            </div>
            
            <div className="flex flex-col items-end gap-4 pointer-events-auto">
              <button 
                onClick={toggleMusic}
                className={`group flex items-center gap-3 px-6 py-3 rounded-full transition-all duration-500 ${
                  muted ? 'bg-pink-600 shadow-[0_0_20px_rgba(219,39,119,0.5)]' : 'bg-white/5 backdrop-blur-xl border border-white/10 hover:bg-white/10'
                }`}
              >
                <span className={`text-[9px] font-bold uppercase tracking-widest transition-all ${muted ? 'block' : 'hidden md:block'}`}>
                  {muted ? 'Nyalakan Musik' : 'Musik Aktif'}
                </span>
                {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
            </div>
          </header>

          {/* CANVAS 3D */}
          <div className="absolute inset-0 cursor-grab active:cursor-grabbing">
            <Canvas shadows dpr={[1, 2]}>
              <Suspense fallback={<Loader />}>
                <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
                <Scene photoIndex={photoIndex} />
                
                <OrbitControls 
                  enableDamping 
                  dampingFactor={0.05}
                  enablePan={false}
                  minDistance={6} 
                  maxDistance={12} 
                  maxPolarAngle={Math.PI / 1.8}
                />

                <EffectComposer multisampling={4}>
                  <Bloom luminanceThreshold={0.8} intensity={1.2} levels={9} mipmapBlur />
                  <Vignette eskil={false} offset={0.1} darkness={0.8} />
                  <Noise opacity={0.03} />
                </EffectComposer>
              </Suspense>
            </Canvas>
          </div>

          {/* QUOTE OVERLAY */}
          <div className="fixed bottom-32 left-0 w-full flex justify-center px-10 pointer-events-none">
            <AnimatePresence mode="wait">
              <motion.div 
                key={photoIndex}
                initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
                transition={{ duration: 1.2, ease: "circOut" }}
                className="max-w-xl text-center"
              >
                <div className="relative inline-block">
                  <SparkleIcon className="absolute -top-6 -left-6 text-pink-500/30 animate-pulse" size={20} />
                  <p className="text-lg md:text-2xl font-serif italic leading-relaxed drop-shadow-2xl text-white">
                    "{galleryData[photoIndex].quote}"
                  </p>
                  <SparkleIcon className="absolute -bottom-6 -right-6 text-pink-500/30 animate-pulse" size={20} />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* PROGRESS BAR */}
          <div className="fixed bottom-12 left-0 w-full flex flex-col items-center gap-4">
            <div className="flex gap-4">
              {galleryData.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPhotoIndex(i)}
                  className="group relative p-2 pointer-events-auto"
                >
                  <div className={`h-[2px] transition-all duration-1000 rounded-full ${
                    i === photoIndex ? 'w-12 bg-pink-500' : 'w-4 bg-white/20 group-hover:bg-white/40'
                  }`} />
                </button>
              ))}
            </div>
          </div>

          {/* AUDIO ELEMENT */}
          <audio ref={audioRef} loop preload="auto">
            <source src={musikRafika} type="audio/mpeg" />
          </audio>
          
        </motion.div>
      )}
    </div>
  )
}