import { Image } from "expo-image";
import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, Easing, StyleSheet, View } from "react-native";

const { height } = Dimensions.get("window");

export default function LoadingScreen() {
  // Background fades in from black
  const bgOpacity = useRef(new Animated.Value(0)).current;
  // Logo starts small and invisible, then springs into place
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.65)).current;
  // Subtle continuous pulse after the logo appears
  const logoPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // 1. Background fades in quickly
    Animated.timing(bgOpacity, {
      toValue: 1,
      duration: 400,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();

    // 2. Logo appears with a spring pop after a short delay
    Animated.sequence([
      Animated.delay(300),
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 350,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 55,
          friction: 7,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      // 3. Gentle breathing pulse after logo settles
      Animated.loop(
        Animated.sequence([
          Animated.timing(logoPulse, {
            toValue: 1.06,
            duration: 900,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(logoPulse, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      ).start();
    });
  }, [bgOpacity, logoOpacity, logoScale, logoPulse]);

  return (
    <View style={styles.container}>
      {/* Background fades in */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: bgOpacity }]}>
        <Image
          source={require("../../assets/images/Mask group.svg")}
          style={styles.background}
          contentFit="cover"
        />
      </Animated.View>

      {/* Logo: spring pop + breathing pulse */}
      <Animated.View
        style={{
          opacity: logoOpacity,
          transform: [{ scale: Animated.multiply(logoScale, logoPulse) }],
        }}
      >
        <Image
          source={require("../../assets/images/Logo.svg")}
          style={styles.logo}
          contentFit="contain"
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  background: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height,
  },
  logo: {
    width: 220,
    height: 220,
  },
});
