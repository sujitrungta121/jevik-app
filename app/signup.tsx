import React , { useState, useEffect }from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,Alert,
  View,ScrollView,Image,TouchableOpacity,TextInput,ActivityIndicator,
  Modal
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Picker } from '@react-native-picker/picker';
import type {StatusBarStyle} from 'react-native';
import Checkbox from 'expo-checkbox';
import { router } from 'expo-router';



const STYLES = ['default', 'dark-content', 'light-content'] as const;
const TRANSITIONS = ['fade', 'slide', 'none'] as const;

const Signup = ({navigation}) => {
  const [hidden, setHidden] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const [states, setStates] = useState([]); // State list from API
  const [selectedStateId, setSelectedStateId] = useState(''); // Selected state ID

  const [statusBarStyle, setStatusBarStyle] = useState<StatusBarStyle>(
    STYLES[0],
  );
  const [statusBarTransition, setStatusBarTransition] = useState<
    'fade' | 'slide' | 'none'
  >(TRANSITIONS[0]);

  const changeStatusBarVisibility = () => setHidden(!hidden);

  const changeStatusBarStyle = () => {
    const styleId = STYLES.indexOf(statusBarStyle) + 1;
    if (styleId === STYLES.length) {
      setStatusBarStyle(STYLES[0]);
    } else {
      setStatusBarStyle(STYLES[styleId]);
    }
  };

  const changeStatusBarTransition = () => {
    const transition = TRANSITIONS.indexOf(statusBarTransition) + 1;
    if (transition === TRANSITIONS.length) {
      setStatusBarTransition(TRANSITIONS[0]);
    } else {
      setStatusBarTransition(TRANSITIONS[transition]);
    }
  };

  useEffect(()=>{

    const fetchStates = async () => {
      try {
        const response = await fetch('https://api.jevikurja.com/Api/stateList');
        const data = await response.json();

        if (data.status === 'success') {
          setStates(data.state_list || []);
        } else {
          Alert.alert('Error', 'Failed to load states.');
        }
      } catch (error) {
        console.error('Error fetching state list:', error);
        Alert.alert('Error', 'Could not load states.');
      }
    };

    fetchStates();

  },[]);

  const [user, setUser] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [gstno, setGstno] = useState('');
  const [password, setPassword] = useState('');
  const [fcm, setFcm] = useState('demo');
  const [referralcode, setReferralcode] = useState('');
  const [isChecked, setChecked] = useState(false); // Checkbox state
  const [showWebView, setShowWebView] = useState(false);
  const [webViewUrl, setWebViewUrl] = useState('');
  const [webViewTitle, setWebViewTitle] = useState('');



  // const storeData = async (token,name,phone,course,s_stnd_year) => {
  //     try {
  //       await AsyncStorage.setItem('token',token);
  //       await AsyncStorage.setItem('name',name);
  //       await AsyncStorage.setItem('phone',phone);
  //       await AsyncStorage.setItem('course',course);
  //       await AsyncStorage.setItem('s_stnd_year',s_stnd_year);
  //     } catch (error) {
  //       console.log(error);
  //     }
  // };

    const handleLogin = async () => {
      if (!user || !password) {
        Alert.alert('Error', 'Please fill all fields.');
        return;
      }

      const payload = new URLSearchParams({
        user_name: user,
        password: password,
        fcm_token: fcm,
      });

      try {
        const response = await fetch('https://yellowprism.in/cart/api/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded', // Correct content type
          },
          body: payload.toString(), // Use URL-encoded string
        });

        const result = await response.json();
        console.log('Response JSON:', result);

        if (response.ok && result.status === 'success') {
          Alert.alert('Success', `Login Done Successfully! User ID: ${result.details.user_id}`);
        } else {
          Alert.alert('Error', result.msg || 'Login failed.');
        }
      } catch (error) {
        console.error('Login Error:', error);
        Alert.alert('Error', 'Failed to connect to the server.');
      }
    };

  const openPrivacyPolicy = () => {
    setWebViewUrl('https://api.jevikurja.com/privacy-policy'); // Replace with actual URL
    setWebViewTitle('Privacy Policy');
    setShowWebView(true);
  };

  const openTermsAndConditions = () => {
    setWebViewUrl('https://api.jevikurja.com/terms-conditions'); // Replace with actual URL
    setWebViewTitle('Terms and Conditions');
    setShowWebView(true);
  };

  const closeWebView = () => {
    setShowWebView(false);
    setWebViewUrl('');
    setWebViewTitle('');
  };

     const doLogin = () =>{
      if(!selectedStateId){
         Alert.alert('Error', 'You must select a state.');
      return;
      }
if (!isChecked) {
      Alert.alert('Error', 'You must agree to the Terms and Conditions and Privacy Policy.');
      return;
    }
           const payload1 = new URLSearchParams({
             name: user,
             email: email,
             mobile: mobile,
             password: password,
             fcm_token: fcm,
             referral_code: referralcode,
             state_id: selectedStateId,
             gst_no: gstno
           });

           setLoading(true);
           fetch('https://api.jevikurja.com/Api/registration', {
           method: 'POST',
           headers: {
              Accept: "application/json",
             'Content-Type': 'application/x-www-form-urlencoded',
           },
           body: payload1.toString(),

           }).then((response) => response.json())
                          .then((responseJson) => {
                            console.log(responseJson,"responseJson");
                            const tmStatus = responseJson.status;
                            if(tmStatus=='success'){
                            //const token = responseJson.details.token;
                            //const user_id = responseJson.details.user_id;
                            //storeData(token,name,user_id);
                            //navigation.navigate('Login');

                            Alert.alert(
                               'Alert',
                               responseJson.msg,
                               [
                               {text: 'OK', onPress: () => console.log('OK Pressed')},
                               ],
                               { cancelable: false }
                               )
                            
                            router.push('/signin');


                            }else{
                               Alert.alert(
                               'Alert',
                               responseJson.msg,
                               [
                               {text: 'OK', onPress: () => console.log('OK Pressed')},
                               ],
                               { cancelable: false }
                               )
                            }

                          }).catch((error) => {
                            console.error(error);
                          }).finally((error) => {
                            setLoading(false);
                           });


                }

   return (

            <View style={styles.container}>
            {isLoading ? (
            <View style={styles.activityIndicatorBody}>
                <ActivityIndicator size="large" color="orange" />
            </View>
              ):(
<Text></Text>
              )
              }
            <ScrollView style={{width:'100%'}}>
               <View style={styles.bg}>




               </View>
         <View style={styles.logincontainer}>



         <View style={styles.loginmenu}>
         <View  style={styles.signin}>
         <View style={styles.imagecontainer}>
                <Image
                    source={{ uri: 'https://api.jevikurja.com/frontend/assets/images/jevik-logo.png' }}
                    style={styles.image2}
                />
            </View>
         <Text style={{color:'#8d41c5',fontSize:30,fontWeight: "700" }}>JEVIK URJA </Text>
         </View>

         </View>



  <View style={styles.formarea}>
  <SafeAreaView>
        <Text style={styles.logintext}>Name</Text>
        <View style={styles.searchSection}>

            <TextInput style={styles.textColor}
                onChangeText={setUser}
                value={user}
                placeholder="Name"
                keyboardType="default"
                placeholderTextColor="gray"
            />
        </View>

        <Text style={styles.logintext}>Email</Text>
                <View style={styles.searchSection}>

                    <TextInput style={styles.textColor}
                        onChangeText={setEmail}
                        value={email}
                        placeholder="Email"
                        keyboardType="default"
                        placeholderTextColor="gray"
                    />
        </View>

        <Text style={styles.logintext}>Mobile</Text>
                <View style={styles.searchSection}>

                    <TextInput style={styles.textColor}
                        onChangeText={setMobile}
                        value={mobile}
                        placeholder="Mobile"
                        keyboardType="default"
                        placeholderTextColor="gray"
                    />
        </View>


        <Text style={styles.logintext}>GST Number</Text>
                <View style={styles.searchSection}>

                    <TextInput style={styles.textColor}
                        onChangeText={setGstno}
                        value={gstno}
                        placeholder="GST Number"
                        keyboardType="default"
                        placeholderTextColor="gray"
                    />
        </View>

        <Text style={styles.logintext}>State</Text>
        <View style={styles.dropdown}>
        <Picker
          selectedValue={selectedStateId}
          onValueChange={(itemValue) => setSelectedStateId(itemValue)}
        >
          <Picker.Item label="Select State" value="" />
          {states.map((state) => (
            <Picker.Item key={state.id} label={state.name} value={state.id} />
          ))}
        </Picker>
      </View>

<Text style={styles.logintext}>Password</Text>
                <View style={styles.searchSection}>

                    <TextInput style={styles.textColor}
                       onChangeText={setPassword}
                        value={password}
                        placeholder="* * * * * *"
                        keyboardType="default"
                        placeholderTextColor="gray"
                        secureTextEntry={true}
                    />
                </View>




<View
    style={{
      marginTop:30,
      marginRight:25,marginLeft:25,
      borderBottomColor: '#a19f9f',
      borderBottomWidth: StyleSheet.hairlineWidth,
    }}
  />


            {/* Terms and Conditions Checkbox */}
            <View style={styles.checkboxContainer}>
              <Checkbox
                style={styles.checkbox}
                value={isChecked}
                onValueChange={setChecked}
                color={isChecked ? '#4630EB' : undefined} // Custom color for the checked state
              />
              <Text style={styles.checkboxLabel}>
                I have read and agree to the{' '}
                <Text style={styles.linkText} onPress={openPrivacyPolicy}>
                  Privacy Policy
                </Text>{' '}
                and{' '}
                <Text style={styles.linkText} onPress={openTermsAndConditions}>
                  Terms and Conditions
                </Text>
              </Text>
            </View>

      </SafeAreaView>

  </View>



         </View>
         <View style={styles.copytext}>

         <TouchableOpacity onPress={doLogin}
            style={styles.signupbutton}>
           <Text style={{ color : '#ffffff',}}>Signup</Text>
           </TouchableOpacity>

         </View>

  </ScrollView >

      {/* WebView Modal */}
      <Modal
        visible={showWebView}
        animationType="slide"
        onRequestClose={closeWebView}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{webViewTitle}</Text>
            <TouchableOpacity onPress={closeWebView} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          <WebView
            source={{ uri: webViewUrl }}
            style={styles.webView}
            startInLoadingState={true}
            renderLoading={() => (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#556b2f" />
                <Text>Loading...</Text>
              </View>
            )}
          />
        </SafeAreaView>
      </Modal>

      </View>

    );
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      backgroundColor:'#ebebeb'
    },
    bg: {
      alignItems: 'center',
    },
    image: {
      width : '100%',
      height : 190,
      marginTop: -49
    },
    image1:{
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
          height: '100%',
      },
      tinyLogo: {
        width : 100,
        height : 100,
        marginTop: 20,resizeMode:'contain'
      },
    logincontainer:{

    },
    bottomcontainer :{
      marginTop: 40,
    },
    bottomtext :{
      fontSize: 18,
      color: '#807e7e',
      paddingLeft : 5,
      paddingRight : 5
    },
    facebook:{
      flexDirection: 'row',
      marginTop : 15,
      marginBottom : 30,
      justifyContent: 'center',
    },
    loginmenu:{
      flexDirection: 'row',
      marginTop : 15,
      justifyContent: 'center',
    },
    signup:{
      marginRight : 150,
      alignItems: 'center',
    },
    input: {
      width: "90%",
      height: 56,
      marginTop: 3,
      borderRadius: 3,
      marginLeft: 'auto',
    marginRight: 'auto',
      borderWidth: 1,
      padding: 10,
      backgroundColor:'#c6cbc9',
      borderColor : '#666666',
      color:'#000',
       flex: 1,
    },
    button:{
      width : '80%',
    },
    logintext:{
      marginLeft: 20,
      marginTop: 20,
      fontSize : 16,
      color:'#000',
    },
    loginbutton:{
    height: 50,
        marginLeft: 'auto',
        marginTop: 30,
        marginRight: 'auto',
        width: "90%",
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 3,
        backgroundColor:'#673ab7'
    },
    signupbutton:{
    height: 50,
        marginLeft: 'auto',

        marginRight: 'auto',
        width: "30%",
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 3,
        backgroundColor:'#556b2f'
    },
    signin:{
        alignItems: 'center',
    },
    copytext:{
    marginTop:10,
    alignItems: 'center',
    },
    searchSection: {
        flex: 1,
        flexDirection: 'row',
        paddingLeft:10,paddingRight:10,
        alignItems: 'center',
        backgroundColor:'#dfdfdf',
        marginLeft:20, marginRight:20,
        height: 56,
        borderRadius: 3,
        borderWidth: 1,
         borderColor : '#c6c6c6',

    },
    searchIcon: {
        padding: 10,
    },
    textColor:{
      flex: 1,
      color:'#000'
    },
    activityIndicatorBody: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        width: '100%',
        height: '100%',
        zIndex:10,
        backgroundColor: 'rgba(52, 52, 52, 0.8)',
        justifyContent: 'center',
      },
      checkboxContainer: {
        marginLeft:25,marginRight:25,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  checkboxLabel: {
    marginLeft:10,
    fontSize: 14,
    color: '#333',
  },
  dropdown: {
  height: 56,
  backgroundColor: '#dfdfdf',
  marginLeft: 20,
  marginRight: 20,
  marginTop: 10,
  borderRadius: 3,
  borderWidth: 1,
  borderColor: '#c6c6c6',
  justifyContent: 'center',
},
  linkText: {
    color: '#0066cc',
    textDecorationLine: 'underline',
  },
  image2:{width:100,height:100},
  imagecontainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  formarea: {
    flex: 1,
  },
  checkbox: {
    margin: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    backgroundColor: '#556b2f',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  webView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },

  });

export default Signup;