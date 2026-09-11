import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface TransitCard3DProps {
  cardNumber: string;
  expiryDate?: string;
  holderName: string;
  className?: string;
}

export function TransitCard3D({
  cardNumber,
  expiryDate,
  holderName,
  className,
}: TransitCard3DProps) {
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [cardWidth, setCardWidth] = useState(320);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Update card width based on container size
    const updateCardWidth = () => {
      if (cardRef.current) {
        const containerWidth = cardRef.current.parentElement?.clientWidth || 320;
        setCardWidth(Math.min(320, containerWidth - 40));
      }
    };

    updateCardWidth();
    window.addEventListener("resize", updateCardWidth);
    return () => window.removeEventListener("resize", updateCardWidth);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Calculate rotation based on mouse position relative to card center
    const rotateYValue = ((e.clientX - centerX) / (rect.width / 2)) * 10;
    const rotateXValue = ((e.clientY - centerY) / (rect.height / 2)) * 10;
    
    setRotateY(rotateYValue);
    setRotateX(-rotateXValue);
  };

  const handleMouseLeave = () => {
    // Animate back to flat position
    setRotateX(0);
    setRotateY(0);
  };

  // Format card number with spaces
  const formatCardNumber = (cardNum: string) => {
    const parts = [];
    for (let i = 0; i < cardNum.length; i += 4) {
      parts.push(cardNum.substring(i, i + 4));
    }
    return parts.join(" ");
  };

  // Format expiry date
  const formatExpiryDate = (date?: string) => {
    if (!date) return "MM/YY";

    const expiry = new Date(date);
    const month = String(expiry.getMonth() + 1).padStart(2, "0");
    const year = String(expiry.getFullYear()).slice(-2);
    return `${month}/${year}`;
  };

  return (
    <div
      ref={cardRef}
      className={cn("relative perspective-1000 cursor-pointer", className)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ width: `${cardWidth}px` }}
    >
      <motion.div
        className="relative bg-gradient-to-br from-primary/90 to-primary rounded-xl shadow-lg overflow-hidden"
        style={{
          width: `${cardWidth}px`,
          height: `${cardWidth * 0.6}px`, // Maintain aspect ratio
          transformStyle: "preserve-3d",
        }}
        animate={{
          rotateY,
          rotateX,
        }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 20,
        }}
      >
        {/* Card Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/30 rounded-full -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/20 rounded-full translate-x-1/3 translate-y-1/2" />
        </div>

        {/* Card Content */}
        <div className="absolute inset-0 p-6 flex flex-col justify-between text-primary-foreground">
          {/* Logo and Chip */}
          <div className="flex justify-between items-start">
            <div className="text-xl font-bold tracking-tight flex items-center gap-1">
              <div className="h-5 w-5 rounded-full bg-white/90" />
              TransitBD
            </div>
            <div className="w-10 h-7 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-md" />
          </div>

          {/* Card Number */}
          <div className="text-xl font-mono tracking-wider">
            {formatCardNumber(cardNumber)}
          </div>

          {/* Card Holder and Expiry */}
          <div className="flex justify-between items-end">
            <div>
              <div className="text-xs text-primary-foreground/70">CARD HOLDER</div>
              <div className="text-sm font-semibold uppercase">{holderName}</div>
            </div>
            <div>
              <div className="text-xs text-primary-foreground/70">EXPIRES</div>
              <div className="text-sm font-mono">{formatExpiryDate(expiryDate)}</div>
            </div>
          </div>
        </div>

        {/* NFC Symbol */}
        <div className="absolute top-6 right-16 opacity-50">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M6 8.75C6 7.23 7.23 6 8.75 6H15.25C16.77 6 18 7.23 18 8.75V15.25C18 16.77 16.77 18 15.25 18H8.75C7.23 18 6 16.77 6 15.25V8.75Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M16 11.25C16.0023 11.5989 15.9187 11.9434 15.7565 12.2536C15.5943 12.5638 15.3583 12.83 15.07 13.03"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M13.5 9.5C14.0363 9.85568 14.4943 10.3358 14.85 10.9"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </motion.div>
    </div>
  );
}