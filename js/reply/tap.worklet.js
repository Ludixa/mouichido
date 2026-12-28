// Hands microphone sound to the page in small pieces. It keeps nothing.
registerProcessor('tap', class extends AudioWorkletProcessor {
  process([input]) { if (input[0]?.length) this.port.postMessage(input[0].slice()); return true; }
});
