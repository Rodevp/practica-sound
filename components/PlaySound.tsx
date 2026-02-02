import { AudioPlayer, createAudioPlayer } from "expo-audio";
import { useEffect, useRef, useState } from "react";
import { Button, StyleSheet, Text, View } from "react-native";
import Animated, {
    cancelAnimation,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
    type SharedValue
} from "react-native-reanimated";

import formatTime from "../utils/format-time";

const BAR_COUNT = 8;
const MAX_HEIGHT = 50;

type BarProps = {
    bar: SharedValue<number>;
}

const Bar = (props: BarProps) => {

    const { bar } = props;

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scaleY: bar.value }],
    }));

    return (
        <Animated.View
            style={[
                {
                    width: 15,
                    marginHorizontal: 3,
                    height: MAX_HEIGHT,
                    backgroundColor: "#22c55e",
                },
                animatedStyle
            ]}
        />
    )
}

export default function PlaySound() {
    const [currentTime, setCurrentTime] = useState("0:0");
    const [isPlaying, setIsPlaying] = useState(false);

    const playerRef = useRef<AudioPlayer | null>(null);
    const barsRef = useRef<SharedValue<number>[] | null>(Array.from({ length: BAR_COUNT }, () => useSharedValue(0.1)));

    const playPause = async () => {
        try {
            if (!playerRef.current) {
                const newPlayer = createAudioPlayer(
                    require("../assets/sound.mp3")
                )
                playerRef.current = newPlayer;
                playerRef.current?.play();
                setIsPlaying(true);
            } else {
                if (isPlaying) {
                    playerRef.current?.pause();
                    setIsPlaying(false);
                } else {
                    playerRef.current?.play();
                    setIsPlaying(true);
                }
            }
        } catch (error) {
            console.log("Error al reproducir/pausar el sonido: ", error);
        }
    }

    const stopSound = async () => {
        if (playerRef.current) {
            playerRef.current.pause();
            playerRef.current.seekTo(0);
            setCurrentTime("0:0");
            setIsPlaying(false);
        }
    }

    const startAnimation = () => {
        barsRef.current?.forEach((bar) => {
            bar.value = withRepeat(
                withTiming(1, { duration: 100 }),
                -1,
                true
            )
        })
    }

    const stopAnimation = () => {
        barsRef.current?.forEach((bar) => {
            cancelAnimation(bar);
            bar.value = withTiming(0.1, { duration: 200 });
        });
    };

    useEffect(() => {

        if (!isPlaying || !playerRef.current) return;

        const id = setInterval(() => {
            setCurrentTime(formatTime(playerRef.current?.currentTime!));

            if (formatTime(playerRef.current?.duration!) === formatTime(playerRef.current?.currentTime!)) {
                stopSound();
            }
        }, 1000);

        return () => clearInterval(id);


    }, [isPlaying])

    useEffect(() => {
        if (!isPlaying) return;

        isPlaying ? startAnimation() : stopAnimation();

        return stopAnimation;

    }, [isPlaying])

    const renderBars = () => {

        return (
            <View
                style={{
                    height: 100,
                    flexDirection: "row",
                    alignItems: "flex-end",
                    overflow: "hidden",
                    backgroundColor: "#222",
                }}>
                {
                    barsRef.current?.map((bar, index) => {
                        return (
                            <Bar key={index} bar={bar} />
                        )
                    })
                }
            </View>
        )
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>🎧 MP3 Player</Text>
            <Button
                title={isPlaying ? 'Pause' : 'Play'}
                onPress={playPause}
            />
            <View style={{ marginTop: 10 }}>
                <Button
                    title="Stop"
                    onPress={stopSound}
                    color="red"
                />
            </View>
            <Text>{currentTime}</Text>
            {renderBars()}
        </View>
    );

}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        marginBottom: 20,
    },
});