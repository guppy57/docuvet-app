import { initLlama } from 'llama.rn'
const { stop, subscribe } = await whisperContext.transcribeRealtime(options)

function startRealtimeTranscribe() {
    subscribe(evt => {
        const { isCapturing, data, processTime, recordingTime } = evt
        console.log(
            `Realtime transcribing: ${isCapturing ? 'ON' : 'OFF'}\n` +
            // The inference text result from audio record:
            `Result: ${data.result}\n\n` +
            `Process time: ${processTime}ms\n` +
            `Recording time: ${recordingTime}ms` +
            `\n\n` +
            `${isCapturing ? 'Capturing...' : 'Finished capturing'} \n` +
            `${data.}`,

        )
        if (!isCapturing) console.log('Finished realtime transcribing')
    })
}

function stopRealtimeTranscribe() {
    stop()
    console.log('Stopped realtime transcribing')
}

// Initial a Llama context with the model (may take a while)
const context = await initLlama({
    model: 'file://<path to gguf model>',
    use_mlock: true,
    n_ctx: 2048,
    n_gpu_layers: 1, // > 0: enable Metal on iOS
})

// Do completion
const { text, timings } = await context.completion(
    {
        prompt: 'This is a conversation between user and llama, a friendly chatbot. respond in simple markdown.\n\nUser: Hello!\nLlama:',
        n_predict: 10,
        stop: ['</s>', 'Llama:', 'User:'],
        // n_threads: 4,
    },
    (data) => {
        // This is a partial completion callback
        const { token } = data
        console.log(`Token: ${token}`)
    },
)
console.log('Result:', text)
console.log('Timings:', timings)
