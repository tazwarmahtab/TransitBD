import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "./button"

const ScrollableTabs = TabsPrimitive.Root

const ScrollableTabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, children, ...props }, ref) => {
  // Use a mutable ref object to store the div element
  const tabsListRef = React.useRef<HTMLDivElement | null>(null)
  const [showLeftArrow, setShowLeftArrow] = React.useState(false)
  const [showRightArrow, setShowRightArrow] = React.useState(false)

  const checkScrollPosition = React.useCallback(() => {
    if (!tabsListRef.current) return
    
    const container = tabsListRef.current
    setShowLeftArrow(container.scrollLeft > 0)
    setShowRightArrow(
      container.scrollLeft < container.scrollWidth - container.clientWidth - 5
    )
  }, [])

  React.useEffect(() => {
    const list = tabsListRef.current
    if (list) {
      checkScrollPosition()
      // Set up resize observer to check when the sizes change
      const observer = new ResizeObserver(() => {
        checkScrollPosition()
      })
      observer.observe(list)
      
      // Add scroll event listener
      list.addEventListener("scroll", checkScrollPosition)
      
      return () => {
        observer.disconnect()
        list.removeEventListener("scroll", checkScrollPosition)
      }
    }
  }, [checkScrollPosition])

  const handleScroll = (direction: "left" | "right") => {
    const list = tabsListRef.current
    if (!list) return
    
    const scrollAmount = direction === "left" ? -120 : 120
    list.scrollBy({ left: scrollAmount, behavior: "smooth" })
  }

  return (
    <div className="relative flex items-center group">
      {showLeftArrow && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-0 z-20 h-8 w-8 rounded-full shadow-sm border bg-background opacity-80 hover:opacity-100 transition-opacity"
          onClick={() => handleScroll("left")}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="sr-only">Scroll left</span>
        </Button>
      )}
      
      <TabsPrimitive.List
        ref={(el) => {
          // Apply the forwarded ref
          if (typeof ref === 'function') {
            ref(el)
          } else if (ref) {
            // Use a safer approach for providing the ref value
            (ref as any).current = el
          }
          
          // Set our local ref - this is a mutable ref so we can assign to it
          tabsListRef.current = el as HTMLDivElement | null
        }}
        className={cn(
          "flex overflow-x-auto scrollbar-hide py-1 px-1 bg-muted rounded-md relative z-10",
          className
        )}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        {...props}
      >
        {children}
      </TabsPrimitive.List>
      
      {showRightArrow && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-0 z-20 h-8 w-8 rounded-full shadow-sm border bg-background opacity-80 hover:opacity-100 transition-opacity"
          onClick={() => handleScroll("right")}
        >
          <ChevronRight className="h-4 w-4" />
          <span className="sr-only">Scroll right</span>
        </Button>
      )}
    </div>
  )
})
ScrollableTabsList.displayName = "ScrollableTabsList"

const ScrollableTabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3.5 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm data-[state=active]:border-b-2 data-[state=active]:border-primary min-w-max flex-shrink-0",
      className
    )}
    {...props}
  />
))
ScrollableTabsTrigger.displayName = TabsPrimitive.Trigger.displayName

const ScrollableTabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "mt-3 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      className
    )}
    {...props}
  />
))
ScrollableTabsContent.displayName = TabsPrimitive.Content.displayName

// Add custom CSS for hiding scrollbars
const ScrollbarStyles = () => (
  <style dangerouslySetInnerHTML={{
    __html: `
    .scrollbar-hide::-webkit-scrollbar {
      display: none;
    }
    
    .scrollbar-hide {
      -ms-overflow-style: none;
      scrollbar-width: none;
    }
  `}} />
)

export { 
  ScrollableTabs, 
  ScrollableTabsList, 
  ScrollableTabsTrigger, 
  ScrollableTabsContent,
  ScrollbarStyles
}