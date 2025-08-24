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
    Alert,
    Modal
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import QRCodeScanner from 'react-native-qrcode-scanner';
import { RNCamera } from 'react-native-camera';

import appConfig from "../appConfig";

const QrScreen = ({ navigation }) => {
    const [userToken, setUserToken] = useState("");
    const [ModalVisible, setModalVisible] = useState(false);
    const [modalServiceTitle, setModalServiceTitle] = useState("Не определён");
    const [modalServiceText, setModalServiceText] = useState("...");
    const [modalServiveJson, setModalServiceJson] = useState("{}");

    const [modalActionLoading, setModalActionLoading] = useState(false);

    const goBackHandler = () => {
        navigation.navigate("Home");
    }

    const acceptAction = () => {
        try{
            let data = JSON.parse(modalServiveJson);

            switch (data.service) {
                case "workspace":
                    switch (data.action) {
                        case "sign":
                            let secret = data.secret;
                            setModalActionLoading(true);

                            let xhr = new XMLHttpRequest();
                            let adress = encodeURI(appConfig.workspaceApiAddres + "sign/auth/" + secret);
                            xhr.open('POST', adress, true);
                            xhr.setRequestHeader('Content-Type', 'application/json');
                            xhr.setRequestHeader("auth", userToken);
                            xhr.send();
                            xhr.onreadystatechange = function () {
                                if (xhr.readyState == 4) {
                                    if (xhr.status == 200) {
                                        setModalVisible(false);
                                    } else {
                                        try {
                                            let response = JSON.parse(xhr.responseText);

                                            setModalServiceTitle("Внимане!");
                                            setModalServiceText(response.message);
                                        } catch {
                                            setModalServiceTitle("Внимане!");
                                            setModalServiceText("Неизвестная ошибка");
                                        }
                                    }
                                    setModalActionLoading(false);
                                }
                            }
                        break;
                    }
                break;
            }
        }catch{
            Alert.alert("Внимание!", "Не корректный код.");
        }
    }

    const QrModal = () => {
        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={ModalVisible}
                onRequestClose={() => {
                    setModalVisible(!ModalVisible);
                }}>
                <View style={styles.modalView}>
                    <Text style={styles.headerTitle}>{modalServiceTitle}</Text>
                    <Text style={styles.headerSubTitle}>{modalServiceText}</Text>

                    <TouchableOpacity
                        style={[styles.acceptActionButton]}
                        onPress={() => acceptAction()}>
                        {modalActionLoading ? <ActivityIndicator size="large" style={{ marginTop: 15 }} /> : <Text style={styles.hideModalButtonText}>Подтвердить</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.hideModalButton]}
                        onPress={() => setModalVisible(!ModalVisible)}>
                        <Text style={styles.hideModalButtonText}>Закрыть</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
    }

    const onSuccess = e => {
        setModalVisible(true);

        try{
            let data = JSON.parse(e.data);
            setModalServiceJson(e.data);

            switch(data.service){
                case "workspace":
                    setModalServiceTitle("Workspace");

                    switch(data.action){
                        case "sign":
                            setModalServiceText("Цифровая подпись workspace.");
                        break;
                        default:
                            setModalServiceText("Неизвестное действие");
                        break;
                    }
                break;
                default:
                    setModalServiceTitle("Не определён");
                break;
            }


        }catch{
            Alert.alert("Внимание!", "Возможно, этот код не поддерживается.");
        }
    };

    useEffect(() => {
        AsyncStorage.getItem("TOKEN").then((value) => {
            if (value !== null) {
                setUserToken(value);
            } else {
                navigation.navigate("SignIn");
            }
        });
    }, []);

    return (
        <SafeAreaView style={{ backgroundColor: 'rgb(186, 214, 251)' }}>
            <StatusBar />
            <View style={styles.background} keyboardShouldPersistTaps='handled'>

                <View style={styles.header}>
                    <Text style={styles.headerTitle}>QR-код</Text>

                    <TouchableOpacity style={styles.navButton} onPress={goBackHandler}>
                        <Image style={styles.navButtonImage} source={require("../source/images/icon_back.png")} />
                    </TouchableOpacity>
                </View>

                <QRCodeScanner
                    onRead={onSuccess}
                    containerStyle={styles.qrScanner}
                    cameraStyle={styles.qrCameraScanner}
                />

                <QrModal />
            </View>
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
    headerSubTitle:{
        width:"80%",
        marginLeft:"10%",
        textAlign: 'center',
        fontFamily: 'Trebuchet MS',
        fontSize: 20,
        color: '#000',
        marginTop: 18
    },
    qrScanner:{
        width:"100%",
        height:300,
        position:"relative",
        top:0,
        left:0
    },
    qrCameraScanner:{
        width:"80%",
        marginLeft:"10%",
        maxHeight:200
    },
    modalView: {
        width: "100%",
        height: 630,
        backgroundColor: 'white',
        borderRadius: 20,
        borderWidth: 2,
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
        backgroundColor: 'rgb(186, 214, 251)',
        position: "absolute",
        bottom: -10,
        left: 0,
        borderColor: "rgb(141,157,237)"
    },
    hideModalButton: {
        width: 250,
        height: 60,
        position: "absolute",
        left: "50%",
        bottom: 60,
        marginLeft: -125,
        backgroundColor: "rgb(141, 157, 237)",
        borderRadius: 15
    },
    hideModalButtonText: {
        width: "100%",
        fontFamily: 'Trebuchet MS',
        fontSize: 28,
        color: "rgb(0, 0, 0)",
        textAlign: "center",
        marginTop: 10
    },
    acceptActionButton: {
        width: 250,
        height: 60,
        position: "absolute",
        left: "50%",
        bottom: 135,
        marginLeft: -125,
        backgroundColor: "rgb(141, 157, 237)",
        borderRadius: 15
    }
});

export default QrScreen