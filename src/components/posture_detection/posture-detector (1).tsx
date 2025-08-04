"use client"

import { useRef, useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Camera, Play, Square, Info } from "lucide-react"

// Exercise configurations
const EXERCISE_CONFIGS = {
  squat: {
    name: "Squat",
    instructions: [
      "Stand with feet shoulder-width apart",
      "Keep your back straight",
      "Bend your knees and lower your body as if sitting in a chair",
      "Keep your knees aligned with your toes",
      "Go as low as comfortable, ideally until thighs are parallel to the ground",
      "Push through your heels to return to standing position",
    ],
    tips: "Focus on keeping your chest up and back straight. Don't let your knees collapse inward.",
  },
  pushup: {
    name: "Push-up",
    instructions: [
      "Start in a plank position with hands slightly wider than shoulder-width",
      "Keep your body in a straight line from head to heels",
      "Lower your body until your chest nearly touches the floor",
      "Keep elbows at about a 45-degree angle to your body",
      "Push back up to the starting position",
    ],
    tips: "Keep your core engaged throughout the movement. Don't let your hips sag or pike up.",
  },
}

export default function PostureDetector() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isVideoActive, setIsVideoActive] = useState(false)
  const [exercise, setExercise] = useState("squat")
  const [showInstructions, setShowInstructions] = useState(false)
  const [countdown, setCountdown] = useState<number | null>(null)
  const [repCount, setRepCount] = useState(0)
  const [feedback, setFeedback] = useState("")

  // Start webcam
  useEffect(() => {
    async function setupCamera() {
      if (!videoRef.current) return

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
          audio: false,
        })

        videoRef.current.srcObject = stream
        setFeedback("Camera connected! Select an exercise and press Start.")
      } catch (error) {
        console.error("Error accessing webcam:", error)
        setFeedback("Error accessing webcam. Please check permissions.")
      }
    }

    setupCamera()

    return () => {
      // Stop webcam on cleanup
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  // Toggle video active state
  const toggleVideo = () => {
    if (!isVideoActive) {
      setIsVideoActive(true)
      startCountdown()
    } else {
      setIsVideoActive(false)
      setCountdown(null)
    }
  }

  // Start countdown before exercise
  const startCountdown = () => {
    setCountdown(3)
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev === 1) {
          clearInterval(interval)
          startExerciseTracking()
          return null
        }
        return prev - 1
      })
    }, 1000)
  }

  // Start exercise tracking
  const startExerciseTracking = () => {
    setRepCount(0)
    setFeedback(`Begin your ${EXERCISE_CONFIGS[exercise].name}. Follow the form shown in the instructions.`)

    // Simulate rep counting (in a real app, this would use pose detection)
    // For this simplified version, we'll just increment the counter every few seconds
    const repInterval = setInterval(() => {
      if (!isVideoActive) {
        clearInterval(repInterval)
        return
      }

      setRepCount((prev) => {
        const newCount = prev + 1
        if (newCount >= 10) {
          clearInterval(repInterval)
          setFeedback("Great job! You've completed 10 reps.")
          return 10
        }

        // Provide random feedback occasionally
        if (newCount % 3 === 0) {
          const tips = [
            "Keep your form tight!",
            "Great work, keep going!",
            "Remember to breathe!",
            "Focus on your form!",
            "You're doing great!",
          ]
          setFeedback(tips[Math.floor(Math.random() * tips.length)])
        }

        return newCount
      })
    }, 3000) // Increment every 3 seconds

    // Cleanup
    return () => clearInterval(repInterval)
  }

  // Handle exercise change
  const handleExerciseChange = (value) => {
    setExercise(value)
    setShowInstructions(false)
    setRepCount(0)
    setFeedback(`Selected ${EXERCISE_CONFIGS[value].name}. Press Start when ready.`)
  }

  // Toggle instructions
  const toggleInstructions = () => {
    setShowInstructions(!showInstructions)
  }

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>Exercise Form Guide</CardTitle>
        <CardDescription>Follow along with guided exercises and track your repetitions</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
          <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" autoPlay playsInline muted />

          {/* Countdown overlay */}
          {countdown !== null && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/70">
              <div className="text-white text-8xl font-bold">{countdown}</div>
            </div>
          )}

          {/* Rep counter */}
          {isVideoActive && countdown === null && (
            <div className="absolute top-4 right-4 bg-black/70 text-white px-4 py-2 rounded-full">
              <span className="font-bold">{repCount}</span> reps
            </div>
          )}

          {/* Camera placeholder when not active */}
          {!isVideoActive && countdown === null && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <Camera className="w-16 h-16 text-white opacity-50" />
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="w-full sm:w-1/3">
            <Select value={exercise} onValueChange={handleExerciseChange} disabled={isVideoActive}>
              <SelectTrigger>
                <SelectValue placeholder="Select exercise" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="squat">Squat</SelectItem>
                <SelectItem value="pushup">Push-up</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            className="w-full sm:w-auto"
            onClick={toggleVideo}
            variant={isVideoActive ? "destructive" : "default"}
          >
            {isVideoActive ? (
              <>
                <Square className="mr-2 h-4 w-4" /> Stop
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" /> Start
              </>
            )}
          </Button>

          <Button className="w-full sm:w-auto" onClick={toggleInstructions} variant="outline">
            <Info className="mr-2 h-4 w-4" />
            {showInstructions ? "Hide Instructions" : "Show Instructions"}
          </Button>
        </div>

        {/* Feedback area */}
        {feedback && (
          <div className="p-4 rounded-lg border border-blue-200 bg-blue-50">
            <p className="text-lg font-medium text-blue-700">{feedback}</p>
          </div>
        )}

        {/* Instructions area */}
        {showInstructions && (
          <div className="p-4 rounded-lg border border-gray-200 bg-gray-50">
            <h3 className="font-bold text-lg mb-2">{EXERCISE_CONFIGS[exercise].name} Instructions</h3>
            <ol className="list-decimal pl-5 mb-4 space-y-1">
              {EXERCISE_CONFIGS[exercise].instructions.map((instruction, index) => (
                <li key={index}>{instruction}</li>
              ))}
            </ol>
            <p className="text-sm font-medium text-gray-700">
              <span className="font-bold">Pro Tip:</span> {EXERCISE_CONFIGS[exercise].tips}
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col text-sm text-muted-foreground">
        <p>Position yourself so your full body is visible in the camera.</p>
        <p>For best results, wear fitted clothing and ensure good lighting.</p>
        <p className="mt-2 text-xs">
          <strong>Note:</strong> This is a simplified version without AI pose detection. In a production environment, we
          would implement proper pose detection.
        </p>
      </CardFooter>
    </Card>
  )
}
