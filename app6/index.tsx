import { StyleSheet, Text, TouchableOpacity, View, Image } from "react-native";
import React, { useEffect } from "react";
import { Link, Stack, router } from "expo-router";

type Props = {};

const WelcomeScreen = (props: Props) => {
  useEffect(() => {
    // Automatically navigate to the SignIn screen after 2 seconds
    const timer = setTimeout(() => {
      router.push("/signin");
    }, 2000);

    // Clear the timer when the component unmounts
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        <Image
          source={require("@/assets/images/jevik-logo.jpg")}
          style={styles.image}
        />
        {/*<Text>Welcome Screen</Text>*/}
{/*        <Link href={"/signin"} asChild>
          <TouchableOpacity>
            <Text>Go to SignIn Screen</Text>
          </TouchableOpacity>
        </Link>*/}
      </View>
    </>
  );
};

export default WelcomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  image: {
    width: 200,
    height: 200,
    resizeMode: "contain",
  },
});
