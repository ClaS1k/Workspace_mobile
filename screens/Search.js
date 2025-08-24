import React, { useState, useEffect } from 'react';
import {
    Text,
    View,
    ScrollView,
    Image,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Button,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    BackHandler,
    Alert
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import appConfig from "../appConfig";

const SearchScreen = ({ navigation }) => {
    const [usersList,  setUsersList] = useState([]);
    const [isUsersLoading, setUsersLoading] = useState(false);
    const [userToken, setUserToken] = useState("");

    const goBackHandler = () => {
        navigation.navigate("Home");
    }

    const getQuery = (text) => {
        if (this.searchWaiting)
            clearTimeout(this.searchWaiting);

        this.searchWaiting = setTimeout(() => {
            this.searchWaiting = null;
            getUsers(text);
        }, 300);
    }
    
    const getUsers = (query) => {
        if(query != ""){
            setUsersLoading(true);

            let xhr = new XMLHttpRequest();
            let adress = encodeURI(appConfig.workspaceApiAddres + "users?query=" + encodeURI(query));
            xhr.open('GET', adress, true);
            xhr.setRequestHeader('Content-Type', 'application/json');
            xhr.setRequestHeader("auth", userToken);
            xhr.send();
            xhr.onreadystatechange = function () {
                if (xhr.readyState == 4) {
                    if (xhr.status == 200) {
                        let response = JSON.parse(xhr.responseText);
                        
                        const renderer_users = [];

                        response.result.forEach((user, index) => {
                            renderer_users.push({ id: user.user_id, username: user.username, phone: user.phone });
                        });

                        setUsersList(renderer_users);
                    } else {
                        try {
                            let response = JSON.parse(xhr.responseText);

                            Alert.alert(response.message);
                        } catch {
                            Alert.alert("Внимание!", "Ошибка загрузки.");
                        }
                    }
                    setUsersLoading(false);
                }
            }
        }
    }

    const userHandler = (user_id) => {
        navigation.navigate('Home', { user_id: user_id })
    }

    const SearchResults = () => {
        return (
            <View>
                {isUsersLoading ? <ActivityIndicator size="large" style={{ marginTop: 10 }} /> : usersList.map((user, index) => {
                    return(
                        <TouchableOpacity style={styles.userButton} onPress={() => userHandler(user.id)}>
                            <Text style={styles.userButtonUsername}>{user.username}</Text>
                            <Text style={styles.userButtonPhone}>{user.phone}</Text>
                        </TouchableOpacity>
                    );
                })} 
            </View>
        );
    }

    useEffect(() => {
        AsyncStorage.getItem("TOKEN").then((value) => {
            if (value !== null) {
                setUserToken(value);
            }else{
                navigation.navigate("SignIn");
            }
        });
    }, []);

    return (
        <SafeAreaView style={{ backgroundColor: 'rgb(186, 214, 251)' }}>
            <StatusBar />
            <ScrollView style={styles.background} keyboardShouldPersistTaps='handled'>

                <View style={styles.header}>
                    <TouchableOpacity style={styles.navButton} onPress={goBackHandler}>
                        <Image style={styles.navButtonImage} source={require("../source/images/icon_back.png")} />
                    </TouchableOpacity>

                    <TextInput
                        placeholderTextColor="rgba(0, 0, 0, 0.5)"
                        style={styles.InputElement}
                        placeholder="Запрос"
                        onChangeText={text => getQuery(text)}
                    />

                    
                </View>

                <SearchResults />

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    background: {
        width: '100%',
        minHeight: '100%',
        backgroundColor: 'rgb(186, 214, 251)'
    },
    header: {
        width: "100%",
        height: 70,
        borderBottomWidth: 2,
        borderColor: "rgb(141,157,237)" 
    },
    navButton: {
        width: 50,
        height: 50,
        position: "absolute",
        top: 10,
        left: 10
    },
    searchButton: {
        width: 50,
        height: 50,
        position: "absolute",
        top: 10,
        right: 10
    },
    navButtonImage: {
        width: 50,
        height: 50,
        position: "absolute",
        top: 0,
        left: 0
    },
    headerTitle: {
        textAlign: 'center',
        fontFamily: 'Trebuchet MS',
        fontSize: 24,
        color: '#000',
        marginTop: 18
    },
    InputElement: {
        width: "75%",
        height: 50,
        backgroundColor: "rgba(255, 255, 255, 0.3)",
        position: "absolute",
        top: 10,
        left: "20%",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "rgba(0, 0, 0, 0.5)",
        fontFamily: 'Trebuchet MS',
        fontSize: 26,
        textAlign: "center",
        color: "black"
    },
    userButton:{
        width: "100%",
        height: 80,
        borderBottomWidth: 1,
        borderColor: "rgb(141,157,237)" 
    },
    userButtonUsername:{
        position: "absolute",
        top: 5,
        left: 10,
        fontFamily: 'Trebuchet MS',
        fontSize: 28,
        color: "black",
    },
    userButtonPhone:{
        position: "absolute",
        top: 45,
        left: 10,
        fontFamily: 'Trebuchet MS',
        fontSize: 18,
        color: "black",
    }
});

export default SearchScreen