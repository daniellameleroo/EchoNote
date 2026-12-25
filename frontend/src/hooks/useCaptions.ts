import { useRef, useState } from "react";
import { transcribeClip } from "../api";

const CLIP_MS = 4000; 

function pickMimeType(): string {
  const options = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  return options.find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
}

export function useCaptions(onError: (message: string) => void) {
  const [captions, setCaptions] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const activeRef = useRef(false);

  async function sendClip(blob: Blob) {
    if (blob.size === 0) return;
    try {
      const text = await transcribeClip(blob);
      if (text) setCaptions((prev) => [...prev, text]);
    } catch (err) {
      onError(`A caption could not be transcribed. ${(err as Error).message}`);
    }
  }

  function recordClip() {
    const mimeType = pickMimeType();
    const recorder = new MediaRecorder(streamRef.current!, mimeType ? { mimeType } : undefined);
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      sendClip(new Blob(chunks, { type: recorder.mimeType }));
      if (activeRef.current) recordClip(); 
    };
    recorderRef.current = recorder;
    recorder.start();
    setTimeout(() => recorder.state === "recording" && recorder.stop(), CLIP_MS);
  }

  async function start() {
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      onError("Microphone access was blocked. Allow it in your browser settings.");
      return;
    }
    activeRef.current = true;
    setIsRecording(true);
    recordClip();
  }

  function stop() {
    activeRef.current = false;
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    setIsRecording(false);
  }

  function clear(){
    setCaptions([]);
    }
  return { captions, isRecording, start, stop, clear };
}