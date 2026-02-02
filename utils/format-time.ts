export default function formatTime(seconds: number) {

    const totalSeconds = Number(seconds);
    if (isNaN(totalSeconds)) return "00:00";

    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;
    const secondsParsed = remainingSeconds.toFixed(0) === "60" ? "59" : remainingSeconds.toFixed(0)

    return `${minutes}:${secondsParsed}`;
}