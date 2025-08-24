import React, { useState, useEffect } from 'react';
import { 
    Text,
    View,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Button,
    TouchableOpacity,
    TextInput,
    ActivityIndicator
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import appConfig from "../appConfig";

const SignInScreen = ({ navigation }) => {
    const [errorMessage, setErrorMessage] = useState("");
    const [showLoading, setShowLoading] = useState(false);

    const [userLogin, setUserLogin] = useState("");
    const [userPassword, setUserPassword] = useState("");

    const setToken = async (token) => {
        await AsyncStorage.setItem('TOKEN', token);    
    }

    const setUserId = async (user_id) => {
        await AsyncStorage.setItem('USER_ID', String(user_id));
    }

    const getLoginValue = e => {
        setUserLogin(e.nativeEvent.text.trim());
    }

    const getPasswordValue = e => {
        setUserPassword(e.nativeEvent.text.trim());
    }

    const auth = () => {
        setShowLoading(true);

        let body = {
            "username": userLogin,
            "password": userPassword
        }

        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "auth");
        xhr.open('POST', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.send(JSON.stringify(body));
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if(xhr.status == 202){
                    let response = JSON.parse(xhr.responseText);

                    setToken(response.token);
                    setUserId(response.user_id);

                    navigation.navigate("Home");
                }else{
                    try{
                        let response = JSON.parse(xhr.responseText);

                        setErrorMessage(response.message);
                    }catch{
                        setErrorMessage("Неизвестная ошибка");
                    }
                }
                setShowLoading(false);
            }
        }
    }

    useEffect(() => {
        AsyncStorage.getItem("TOKEN").then((value) => {
            if (value !== null) {
                navigation.navigate("Home");
            }
        });
    }, []);

    return (
        <SafeAreaView style={{backgroundColor: 'rgb(186, 214, 251)'}}>
            <StatusBar />
            <View style={styles.background}>
                <Text style={styles.title}>Авторизация</Text>

                <View style={styles.loginInputContainer}>
                    <TextInput 
                        placeholderTextColor="rgba(0, 0, 0, 0.5)"
                        style={styles.InputElement}
                        placeholder="Логин"
                        onChange={event => getLoginValue(event)}
                    />
                </View>

                <View style={styles.passwordInputContainer}>
                    <TextInput
                        placeholderTextColor="rgba(0, 0, 0, 0.5)"
                        style={styles.InputElement}
                        secureTextEntry={true}
                        placeholder="Пароль"
                        onChange={event => getPasswordValue(event)}
                    />
                </View>

                <Text style={styles.errorMessage}>{errorMessage}</Text>

                <TouchableOpacity style={styles.authButton} onPress={auth}>
                    {!showLoading ? <Text style={styles.authButtonText}>Вход</Text> : <ActivityIndicator size="large" style={{marginTop:10}} />}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    background: {
        width:'100%',
        height:'100%',
        backgroundColor: 'rgb(186, 214, 251)'
    },
    title:{
        width:'100%',
        textAlign:'center',
        fontFamily: 'Trebuchet MS',
        fontSize: 34,
        color: '#000',
        marginTop: 25
    },
    loginInputContainer:{
        width:"100%",
        height:70,
        marginTop:50
    },
    passwordInputContainer: {
        width: "100%",
        height: 70,
        marginTop: 5
    },
    InputElement:{
        width:"80%",
        height:50,
        backgroundColor:"rgba(255, 255, 255, 0.3)",
        position:"absolute",
        top:10,
        left: "10%",
        borderRadius: 10,
        borderWidth:1,
        borderColor:"rgba(0, 0, 0, 0.5)",
        fontFamily: 'Trebuchet MS',
        fontSize: 26,
        textAlign: "center",
        color:"black"
    },
    errorMessage:{
        width: "100%",
        fontFamily: 'Trebuchet MS',
        fontSize: 20,
        color:"rgb(255, 0, 0)",
        textAlign: "center",
        marginTop:50
    },
    authButton:{
        width:250,
        height:60,
        position:"absolute",
        left:"50%",
        bottom:50,
        marginLeft:-125,
        backgroundColor:"rgb(141, 157, 237)",
        borderRadius:15
    },
    authButtonText:{
        width:"100%",
        fontFamily: 'Trebuchet MS',
        fontSize: 28,
        color: "rgb(0, 0, 0)",
        textAlign: "center",
        marginTop: 10
    }
});

export default SignInScreen