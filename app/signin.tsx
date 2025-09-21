// SignInScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  BackHandler,
  StatusBar,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, Link } from 'expo-router';

const SignInScreen = () => {
  const router = useRouter();
  const [isLoading, setLoading] = useState(false);
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [fcm, setFcm] = useState('demo');

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          router.replace('/(tabs)');
        }
      } catch (error) {
        console.error('Error checking login status:', error);
      }
    };
    checkLogin();
  }, []);

  const storeData = async (token, parent_state) => {
    try {
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('parent_state', parent_state);
    } catch (error) {
      console.log(error);
    }
  };

  const doLogin = () => {
    const payload = new URLSearchParams({
      user_name: user,
      password: password,
      fcm_token: fcm,
    });

    setLoading(true);
    fetch('https://api.jevikurja.com/Api/login', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: payload.toString(),
    })
      .then((response) => response.json())
      .then((responseJson) => {
        if (responseJson.status === 'success') {
          const token = responseJson.details.token;
          const parent_state = responseJson.details.parent_state;

          storeData(token, parent_state);
          Alert.alert('Success', responseJson.msg, [{ text: 'OK' }]);
          router.push('/(tabs)');
        } else {
          Alert.alert('Login Failed', responseJson.msg || responseJson.status);
        }
      })
      .catch((error) => {
        console.error(error);
        Alert.alert('Error', 'Failed to connect to the server.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <View style={styles.container}>
      {isLoading && (
        <View style={styles.activityIndicatorBody}>
          <ActivityIndicator size="large" color="orange" />
        </View>
      )}

      <ScrollView
        style={{ flex: 1, width: '100%' }}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.bg} />

        <View style={styles.logincontainer}>
          <View style={styles.loginmenu}>
            <View style={styles.signin}>
              <View style={styles.imagecontainer}>
                <Image
                  source={{
                    uri: 'https://api.jevikurja.com/frontend/assets/images/jevik-logo.png',
                  }}
                  style={styles.image2}
                />
              </View>
              <Text style={styles.title}>JEVIK URJA</Text>
              <Text style={styles.subtitle}>Account Login</Text>
            </View>
          </View>

          <View style={styles.formarea}>
            <SafeAreaView>
              <Text style={styles.logintext}>Email ID / Mobile No.</Text>
              <View style={styles.searchSection}>
                <TextInput
                  style={styles.textColor}
                  onChangeText={setUser}
                  value={user}
                  placeholder="Email Id / Mobile No."
                  keyboardType="default"
                  placeholderTextColor="gray"
                />
              </View>

              <Text style={styles.logintext}>Password</Text>
              <View style={styles.searchSection}>
                <TextInput
                  style={styles.textColor}
                  onChangeText={setPassword}
                  value={password}
                  placeholder="* * * * * *"
                  keyboardType="default"
                  placeholderTextColor="gray"
                  secureTextEntry={true}
                />
              </View>

              <TouchableOpacity onPress={doLogin} style={styles.loginbutton}>
                <Text style={{ color: '#ffffff' }}>Login</Text>
              </TouchableOpacity>

              <View
                style={{
                  marginTop: 30,
                  marginHorizontal: 25,
                  borderBottomColor: '#a19f9f',
                  borderBottomWidth: StyleSheet.hairlineWidth,
                }}
              />
            </SafeAreaView>
          </View>
        </View>

        <View style={styles.signupRow}>
          <Link href="/signup" asChild>
            <TouchableOpacity>
              <Text style={{ color: 'green' }}>Don't have an account?</Text>
            </TouchableOpacity>
          </Link>
          <Text style={{ color: '#000' }}> Sign up now.</Text>
        </View>
        <View style={styles.signupRow}>
          <Link href="/forgotpassword" asChild>
            <TouchableOpacity>
              <Text style={{ color: 'green' }}>Forgot password?</Text>
            </TouchableOpacity>
          </Link>
          <Text style={{ color: '#000' }}>  Reset It.</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#ebebeb',
  },
  bg: {
    alignItems: 'center',
  },
  logincontainer: {},
  loginmenu: {
    flexDirection: 'row',
    marginTop: 15,
    justifyContent: 'center',
  },
  signin: {
    alignItems: 'center',
  },
  imagecontainer: {},
  image2: {
    width: 100,
    height: 100,
  },
  title: {
    color: '#8d41c5',
    fontSize: 30,
    fontWeight: '700',
  },
  subtitle: {
    color: '#414242',
    fontSize: 18,
    fontWeight: '700',
  },
  formarea: {},
  logintext: {
    marginLeft: 20,
    marginTop: 20,
    fontSize: 16,
    color: '#000',
  },
  searchSection: {
    flexDirection: 'row',
    paddingLeft: 10,
    paddingRight: 10,
    alignItems: 'center',
    backgroundColor: '#dfdfdf',
    marginHorizontal: 20,
    height: 56,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: '#c6c6c6',
  },
  textColor: {
    flex: 1,
    color: '#000',
  },
  loginbutton: {
    height: 50,
    marginHorizontal: 'auto',
    marginTop: 30,
    width: '90%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 3,
    backgroundColor: '#673ab7',
  },
  activityIndicatorBody: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    zIndex: 10,
    backgroundColor: 'rgba(52, 52, 52, 0.8)',
    justifyContent: 'center',
  },
  signupRow: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default SignInScreen;
