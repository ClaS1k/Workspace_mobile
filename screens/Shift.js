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

import appConfig from "../appConfig";

const ShiftScreen = ({ navigation }) => {
    const [userToken, setUserToken] = useState("");
    const [userId, setUserId] = useState(0);
    const [isActiveShift, setActiveShift] = useState(false);

    const [shiftComment, setShiftComment] = useState("");

    const [qrStatusInterval, setQrStatusInterval] = useState(0);
    const [qrStatus, setQrStatus] = useState("Await");
    const [shiftReportText, setShiftReportText] = useState("Загрузка...");

    const [signId, setSignId] = useState(0);
    const [qrCodeLink, setQrCodeLink] = useState("");
    const [qrCodeLoading, setQrCodeLoading] = useState(false);

    const [signModalVisible, setSignModalVisible] = useState(false);

    const [uploadShiftLoading, setUploadShiftLoading] = useState(false);

    const goBackHandler = () => {
        navigation.navigate("Home");
    }

    const getShiftReport = () => {
        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "shifts/report");
        xhr.open('GET', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send();
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 200) {
                    let response = JSON.parse(xhr.responseText);

                    setShiftReportText("Всего " + response.result.cash + " наличными и " + response.result.card + " картой.")
                } else {
                    try {
                        let response = JSON.parse(xhr.responseText);

                        console.log(response.message);
                    } catch {
                        Alert.alert("Внимание!", "Ошибка загрузки.");
                    }
                }
            }
        }
    }

    const getActiveShifts = () => {
        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "shifts/active");
        xhr.open('GET', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send();
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 200) {
                    let response = JSON.parse(xhr.responseText);

                    if(response.result.length == 0){
                        setActiveShift(false);
                    }else{
                        response.result.forEach((item, index) => {
                            if (item.admin_id == userId){
                                setActiveShift(true);
                                getShiftReport();
                                return;
                            }
                        });
                    }
                } else {
                    try {
                        let response = JSON.parse(xhr.responseText);

                        console.log(response.message);
                    } catch {
                        Alert.alert("Внимание!", "Ошибка загрузки.");
                    }
                }
            }
        }
    }

    const getCommentValue = e => {
        setShiftComment(e.nativeEvent.text.trim());
    }

    const createQrCode = () => {
        setQrCodeLoading(true);

        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "sign/qr");
        xhr.open('GET', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send();
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 201) {
                    let response = JSON.parse(xhr.responseText);

                    setQrCodeLink(response.result.image);
                    setSignId(response.result.sign_id);

                    setQrStatus("Created");
                } else {
                    try {
                        let response = JSON.parse(xhr.responseText);

                        Alert.alert(response.message);
                    } catch {
                        Alert.alert("Внимание!", "Ошибка загрузки.");
                    }
                }
                setQrCodeLoading(false);
            }
        }
    }

    const SignQrCode = () => {
        return(
            <View style={styles.signQrView}>
                {qrCodeLoading ? <ActivityIndicator size="large" style={{ marginTop: 15 }} /> : <Image style={styles.modalQrImage}
                    source={{
                        uri: qrCodeLink,
                    }}
                />}
            </View>
        );
    }

    const SignModal = () => {
        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={signModalVisible}
                onRequestClose={() => {
                    setSignModalVisible(!signModalVisible);
                }}>
                <View style={styles.modalView}>

                    <SignQrCode />

                    <Text style={styles.qrStatusText}>{qrStatus}</Text>

                    <TouchableOpacity
                        style={[styles.hideModalButton]}
                        onPress={() => setSignModalVisible(!signModalVisible)}>
                        <Text style={styles.hideModalButtonText}>Закрыть</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
    }

    const uploadShiftHandler = () => {
        setUploadShiftLoading(true);

        let body = {
            "comment": shiftComment,
            "sign_id": signId
        }

        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "shifts/upload");
        xhr.open('POST', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send(JSON.stringify(body));
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 200) {
                    getActiveShifts();
                } else {
                    try {
                        let response = JSON.parse(xhr.responseText);

                        Alert.alert("Внимание!", response.message);
                    } catch {
                        Alert.alert("Внимание!", "Неизвестная ошибка.");
                    }
                }
                setUploadShiftLoading(false);
            }
        }
    }

    const ActiveShift = () => {
        return(
            <View style={styles.activeShiftWindow}>
                <View style={styles.commentInputContainer}>
                    <TextInput
                        placeholderTextColor="rgba(0, 0, 0, 0.5)"
                        style={styles.InputElement}
                        placeholder="Комментарий"
                        onChange={event => getCommentValue(event)}
                    />
                </View>

                <View style={styles.commentInputContainer}>
                    <Text style={styles.defaultTitle}>{shiftReportText}</Text>
                </View>

                <View style={styles.bottomControls}>
                    <TouchableOpacity style={styles.saleButton} onPress={uploadShiftHandler}>
                        {uploadShiftLoading ? <ActivityIndicator size="large" style={{ marginTop: 15 }} /> : <Text style={styles.saleButtonText}>Закрыть смену</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.editCartButton} onPress={() => {
                        setSignModalVisible(true);
                        createQrCode();
                    }}>
                        <Image style={styles.BottomControlsImage} source={require("../source/images/icon_sign.png")} />
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    const startShiftHandler = () => {
        setUploadShiftLoading(true);

        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "shifts/init");
        xhr.open('POST', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send();
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 200) {
                    getActiveShifts();
                } else {
                    try {
                        let response = JSON.parse(xhr.responseText);

                        console.log(response.message);
                    } catch {
                        console.log("Неизвестная ошибка");
                    }
                }
                setUploadShiftLoading(false);
            }
        }  
    }

    const InitShift = () => {
        return (
            <View style={styles.activeShiftWindow}>
                <TouchableOpacity
                    style={[styles.hideModalButton]}
                    onPress={startShiftHandler}>
                    {uploadShiftLoading ? <ActivityIndicator size="large" style={{ marginTop: 15 }} /> : <Text style={styles.hideModalButtonText}>Начать</Text>}
                </TouchableOpacity>
            </View>
        );
    }

    useEffect(() => {
        AsyncStorage.getItem("TOKEN").then((value) => {
            if (value !== null) {
                setUserToken(value);
            } else {
                navigation.navigate("SignIn");
            }
        });
    }, []);

    useEffect(() => {
        if (signId != 0){

            setQrStatusInterval(
                setInterval(() => {
                    let xhr = new XMLHttpRequest();
                    let adress = encodeURI(appConfig.workspaceApiAddres + "sign/status/" + signId);
                    xhr.open('GET', adress, true);
                    xhr.setRequestHeader('Content-Type', 'application/json');
                    xhr.setRequestHeader("auth", userToken);
                    xhr.send();
                    xhr.onreadystatechange = function () {
                        if (xhr.readyState == 4) {
                            if (xhr.status == 200) {
                                let response = JSON.parse(xhr.responseText);

                                if (response.result.status == "accepted") {
                                    setQrStatus("Accepted");
                                    clearInterval(qrStatusInterval);
                                }

                                if (response.result.status == "deprecated") {
                                    setQrStatus("Deprecated");
                                    clearInterval(qrStatusInterval);
                                }
                            } else {
                                try {
                                    let response = JSON.parse(xhr.responseText);

                                    console.log(response.message);
                                } catch {
                                    Alert.alert("Внимание!", "Ошибка загрузки.");
                                }
                            }
                        }
                    }
                }, 2000)
            );
    
        }
    }, [signId]);

    useEffect(() => {
        if (userToken != ""){
            createQrCode();
        }

        AsyncStorage.getItem("USER_ID").then((value) => {
            if (value !== null) {
                setUserId(value);
            } else {
                navigation.navigate("SignIn");
            }
        });
    }, [userToken]);

    useEffect(() => {
        getActiveShifts();
    }, [userId]);

    return (
        <SafeAreaView style={{ backgroundColor: 'rgb(186, 214, 251)' }}>
            <StatusBar />
            <View style={styles.background} keyboardShouldPersistTaps='handled'>

                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Смена</Text>

                    <TouchableOpacity style={styles.navButton} onPress={goBackHandler}>
                        <Image style={styles.navButtonImage} source={require("../source/images/icon_back.png")} />
                    </TouchableOpacity>

                </View>

                {isActiveShift ? <ActiveShift /> : <InitShift />}

                <SignModal />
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
    defaultTitle: {
        textAlign: 'center',
        fontFamily: 'Trebuchet MS',
        fontSize: 20,
        color: '#000',
        marginTop: 5
    },
    activeShiftWindow:{
        width:"100%",
        height:"85%",
        position:"relative",
        top:0,
        left:0
    },
    commentInputContainer: {
        width: "100%",
        height: 70,
        marginTop: 50
    },
    InputElement: {
        width: "80%",
        height: 50,
        backgroundColor: "rgba(255, 255, 255, 0.3)",
        position: "absolute",
        top: 10,
        left: "10%",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "rgba(0, 0, 0, 0.5)",
        fontFamily: 'Trebuchet MS',
        fontSize: 26,
        textAlign: "center",
        color: "black"
    },
    saleButton: {
        width: 260,
        height: 60,
        position: "absolute",
        left: "50%",
        bottom: 50,
        marginLeft: -160,
        backgroundColor: "rgb(141, 157, 237)",
        borderRadius: 15
    },
    saleButtonText: {
        width: "100%",
        fontFamily: 'Trebuchet MS',
        fontSize: 28,
        color: "rgb(0, 0, 0)",
        textAlign: "center",
        marginTop: 10
    },
    bottomControls: {
        width: "100%",
        height: 160,
        position: "absolute",
        bottom: 0,
        left: 0
    },
    editCartButton: {
        width: 60,
        height: 60,
        position: "absolute",
        left: "50%",
        bottom: 50,
        marginLeft: 110,
        backgroundColor: "rgb(141, 157, 237)",
        borderRadius: 15
    },
    BottomControlsImage: {
        width: 40,
        height: 40,
        position: "absolute",
        top: 10,
        left: 10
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
    modalQrImage:{
        width:250,
        height:250,
        position:"absolute",
        top:30,
        left:"50%",
        marginLeft:-125
    },
    qrStatusText:{
        width: "100%",
        fontFamily: 'Trebuchet MS',
        fontSize: 28,
        color: "rgb(0, 0, 0)",
        textAlign: "center",
        marginTop: 340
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
    }
});

export default ShiftScreen