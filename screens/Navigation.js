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
    ActivityIndicator
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import appConfig from "../appConfig";

const NavigationScreen = ({ navigation }) => {
    const clearDb = async () => {
        await AsyncStorage.clear();
    }

    const indexHandler = () => {
        navigation.navigate("Home");
    }

    const hostsHandler = () => {
        navigation.navigate("Hosts");
    }

    const logoutHandler = () => {
        clearDb();
        navigation.navigate("SignIn");
    }

    const shiftHandler = () => {
        navigation.navigate("Shift");
    }

    const qrHandler = () => {
        navigation.navigate("Qr");
    }

    const docsHandler = () => {
        navigation.navigate("Docs");
    }

    return (
        <SafeAreaView style={{ backgroundColor: 'rgb(186, 214, 251)' }}>
            <StatusBar />
            <ScrollView style={styles.background} keyboardShouldPersistTaps='handled'>

                <TouchableOpacity style={styles.navButton} onPress={indexHandler}>
                    <Image style={styles.navButtonImage} source={require("../source/images/icon_home.png")} />
                    <Text style={styles.navButtonText}>Главная</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navButton} onPress={hostsHandler}>
                    <Image style={styles.navButtonImage} source={require("../source/images/icon_hosts.png")} />
                    <Text style={styles.navButtonText}>Хосты</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navButton} onPress={shiftHandler}>
                    <Image style={styles.navButtonImage} source={require("../source/images/icon_shift.png")} />
                    <Text style={styles.navButtonText}>Cмена</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navButton} onPress={docsHandler}>
                    <Image style={styles.navButtonImage} source={require("../source/images/icon_invoice.png")} />
                    <Text style={styles.navButtonText}>Документы</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navButton} onPress={qrHandler}>
                    <Image style={styles.navButtonImage} source={require("../source/images/icon_qr.png")} />
                    <Text style={styles.navButtonText}>QR-код</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navButton} onPress={logoutHandler}>
                    <Image style={styles.navButtonImage} source={require("../source/images/icon_logout.png")} />
                    <Text style={styles.navButtonText}>Выйти</Text>
                </TouchableOpacity>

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
    navButton:{
        width:"100%",
        height:80,
        borderBottomWidth:2,
        borderColor:"rgb(141,157,237)"   
    },
    navButtonImage:{
        width: 56,
        height: 56,
        position: "absolute",
        top: 12,
        left: 10
    },
    navButtonText:{
        position: "absolute",
        top: 19,
        left: 80,
        fontFamily: 'Trebuchet MS',
        fontSize: 28,
        color: "black",
    }
});

export default NavigationScreen