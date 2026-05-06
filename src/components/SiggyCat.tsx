"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import Image from "next/image";

export type CoinSide = "heads" | "tails";

interface SiggyCatProps {
  result?: CoinSide | null;
  isFlipping: boolean;
  showResult: boolean;
  onAnimationEnd?: () => void;
}

// Easing functions for smooth animation
function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutBounce(t: number): number {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
  if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
  return n1 * (t -= 2.625 / d1) * t + 0.984375;
}

export function SiggyCat({
  result,
  isFlipping,
  showResult,
  onAnimationEnd,
}: SiggyCatProps) {
  const catRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const [currentView, setCurrentView] = useState<"front" | "back">("front");
  const [showLabel, setShowLabel] = useState(false);

  // Reset view when not flipping
  useEffect(() => {
    if (!isFlipping && showResult && result) {
      setCurrentView(result === "heads" ? "front" : "back");
      setShowLabel(true);
    }
    if (!isFlipping && !showResult) {
      setCurrentView("front");
      setShowLabel(false);
    }
  }, [isFlipping, showResult, result]);

  // Main backdive animation
  useEffect(() => {
    if (!isFlipping || !result) return;

    setShowLabel(false);
    const element = catRef.current;
    if (!element) return;

    // Determine final rotation
    // 4 full backflips = 4 * 360 = 1440 degrees
    // HEADS: even number of half-rotations (cat faces forward)
    // TAILS: odd number of half-rotations (cat faces backward)
    const totalSpins = 4;
    const finalRotation =
      totalSpins * 360 + (result === "tails" ? 180 : 0);

    const startTime = performance.now();
    const duration = 2800; // 2.8 seconds total animation

    let imageSwapped = false;

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const rawProgress = Math.min(elapsed / duration, 1);

      // ── Phase breakdown ─────────────────────────────
      // 0-10%:   Crouch (slight squash before jump)
      // 10-45%:  Launch up + spinning (going up)
      // 45-75%:  Peak + coming down (still spinning)
      // 75-100%: Landing + bounce

      let y: number;
      let rotation: number;
      let scale: number;

      if (rawProgress < 0.08) {
        // Crouch phase - squash down slightly before jumping
        const crouchProgress = rawProgress / 0.08;
        y = 10 * easeOutCubic(crouchProgress); // push down 10px
        rotation = 0;
        scale = 1 + 0.08 * easeOutCubic(crouchProgress); // squash: wider
      } else if (rawProgress < 0.45) {
        // Launch phase - going up + spinning
        const launchProgress = (rawProgress - 0.08) / 0.37;
        const easedUp = easeOutCubic(launchProgress);
        y = -280 * easedUp; // go up 280px
        rotation = finalRotation * 0.5 * easeInOutCubic(launchProgress);
        scale = 1 + 0.08 - 0.2 * easeOutCubic(launchProgress); // stretch then shrink
      } else if (rawProgress < 0.75) {
        // Peak + coming down
        const fallProgress = (rawProgress - 0.45) / 0.3;
        const easedDown = easeInOutCubic(fallProgress);
        y = -280 * (1 - easedDown); // come back down
        rotation =
          finalRotation * 0.5 + finalRotation * 0.35 * easeInOutCubic(fallProgress);
        scale = 0.8 + 0.15 * easedDown; // grow back as it descends
      } else {
        // Landing + bounce
        const landProgress = (rawProgress - 0.75) / 0.25;
        const easedLand = easeOutBounce(landProgress);
        y = 0;
        rotation =
          finalRotation * 0.85 + finalRotation * 0.15 * easeInOutCubic(landProgress);
        scale = 0.95 + 0.05 * easedLand; // settle to 1.0

        // Small bounce effect on Y
        if (landProgress < 0.5) {
          y = -25 * Math.sin(Math.PI * landProgress * 2) * (1 - landProgress);
        } else {
          y = -8 * Math.sin(Math.PI * (landProgress - 0.5) * 2) * (1 - landProgress);
        }
      }

      // Swap image at peak of jump (when spinning fastest)
      if (rawProgress > 0.35 && !imageSwapped) {
        setCurrentView(result === "tails" ? "back" : "front");
        imageSwapped = true;
      }

      element.style.transform = `translateY(${y}px) rotate(${rotation}deg) scale(${scale})`;

      if (rawProgress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        // Animation complete - ensure final position
        element.style.transform = `translateY(0px) rotate(${finalRotation}deg) scale(1)`;
        // Quick settle transition
        setTimeout(() => {
          element.style.transition = "transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)";
          element.style.transform = `translateY(0px) rotate(${finalRotation}deg) scale(1)`;
          // Remove transition after settle
          setTimeout(() => {
            element.style.transition = "none";
            onAnimationEnd?.();
          }, 400);
        }, 50);
      }
    };

    // Start the animation
    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isFlipping, result, onAnimationEnd]);

  // Idle hover animation
  const [isHovering, setIsHovering] = useState(false);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Siggy Cat Container */}
      <div
        className="relative"
        style={{ perspective: "1200px" }}
      >
        <div
          ref={catRef}
          className="cursor-pointer select-none"
          onMouseEnter={() => !isFlipping && setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          style={{
            transition: !isFlipping && !showResult ? "transform 0.3s ease" : "none",
            transform: !isFlipping && !showResult
              ? `translateY(${isHovering ? -8 : 0}px) scale(${isHovering ? 1.03 : 1})`
              : undefined,
          }}
        >
          <div
            className="relative w-40 h-60 sm:w-48 sm:h-72"
          >
            <Image
              src={currentView === "front" ? "/siggy-front.png" : "/siggy-back.png"}
              alt={currentView === "front" ? "Siggy Cat - Face" : "Siggy Cat - Tail"}
              fill
              className="object-contain"
              priority
              draggable={false}
            />
          </div>
        </div>

        {/* Result Label */}
        {showLabel && result && (
          <div
            className={`absolute -bottom-2 left-1/2 -translate-x-1/2 px-5 py-2 rounded-full font-bold text-sm tracking-wide whitespace-nowrap animate-bounce ${
              result === "heads"
                ? "bg-emerald-500 text-white"
                : "bg-red-500 text-white"
            }`}
          >
            {result === "heads" ? "🐱 FACE" : "🔮 TAIL"}
          </div>
        )}
      </div>

      {/* Idle state - show both sides preview */}
      {!isFlipping && !showResult && (
        <div className="flex gap-6 mt-2">
          <div className="text-center">
            <div className="w-10 h-14">
              <Image
                src="/siggy-front.png"
                alt="Face"
                width={40}
                height={56}
                className="object-contain"
              />
            </div>
            <span className="text-[10px] text-gray-500 mt-1 block">FACE</span>
          </div>
          <div className="text-center">
            <div className="w-10 h-14">
              <Image
                src="/siggy-back.png"
                alt="Tail"
                width={40}
                height={56}
                className="object-contain"
              />
            </div>
            <span className="text-[10px] text-gray-500 mt-1 block">TAIL</span>
          </div>
        </div>
      )}
    </div>
  );
}
