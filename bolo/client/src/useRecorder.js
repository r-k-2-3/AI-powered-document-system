// This hook records microphone audio in the browser and returns it when stopped.
import { useRef, useState } from "react";

export default function useRecorder() {
  const recorderRef = useRef(null);
  const partsRef = useRef([]);
  const [isRecording, setIsRecording] = useState(false);

  // Ask for microphone permission and start collecting audio chunks.
  async function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      throw new Error("This browser does not support microphone recording.");
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    partsRef.current = [];
    recorderRef.current = recorder;
    recorder.ondataavailable = (event) => { if (event.data.size) partsRef.current.push(event.data); };
    recorder.start();
    setIsRecording(true);
  }

  // Stop the microphone and join the saved chunks into one audio blob.
  function stopRecording() {
    return new Promise((resolve) => {
      const recorder = recorderRef.current;
      if (!recorder) return resolve(null);
      recorder.onstop = () => {
        recorder.stream.getTracks().forEach((track) => track.stop());
        setIsRecording(false);
        resolve(new Blob(partsRef.current, { type: recorder.mimeType || "audio/webm" }));
      };
      recorder.stop();
    });
  }

  return { isRecording, startRecording, stopRecording };
}
