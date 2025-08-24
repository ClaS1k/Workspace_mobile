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

const HostsScreen = ({ navigation }) => {
    const [hostsList, setHostsList] = useState([]); 
    const [isHostsLoading, setHostsLoading] = useState(false);
    const [userToken, setUserToken] = useState("");

    const [modalHostLoading, setModalHostLoading] = useState(false);
    const [modalSessionLoading, setModalSessionLoading] = useState(false);
    const [disableHostLoading, setDisableHostLoading] = useState(false);

    const [selectedHostId, setSelectedHostId] = useState(0);
    const [modalHeader, setModalHeader] = useState("Не выбран");
    const [modalPlayerName, setModalPlayerName] = useState("Свободен");
    const [modalAvailableTime, setModalAvailableTime] = useState(0);
    const [modalSessionSpan, setModalSessionSpan] = useState(0);

    const [hostsModalVisible, setHostsModalVisible] = useState(false);

    const goBackHandler = () => {
        navigation.navigate("Home");
    }

    const navHandler = () => {
        navigation.navigate("Navigation");
    }

    const getHosts = () => {
        setHostsLoading(true);

        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "hosts");
        xhr.open('GET', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send();
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 200) {
                    let response = JSON.parse(xhr.responseText);

                    const renderer_hosts = [];

                    response.result.forEach((hosts, index) => {
                        renderer_hosts.push({ id: hosts.id, name: hosts.name, player_id: hosts.player_id, player_name: hosts.player_name, room: hosts.room, is_paused: hosts.is_paused });
                    });

                    setHostsList(renderer_hosts);
                } else {
                    try {
                        let response = JSON.parse(xhr.responseText);

                        Alert.alert(response.message);
                    } catch {
                        Alert.alert("Внимание!", "Ошибка загрузки.");
                    }
                }
                setHostsLoading(false);
            }
        }
    }

    const getHost = (host_id) => {
        setModalHostLoading(true);

        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "hosts/" + host_id);
        xhr.open('GET', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send();
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 200) {
                    let response = JSON.parse(xhr.responseText);

                    setModalHeader(response.result.name);
                    setModalPlayerName(response.result.player_name);
                    
                    if(response.result.player_id != 0){
                        getSessionData(response.result.id);
                    }else{
                        setModalAvailableTime(0);
                        setModalSessionSpan(0);
                    }
                } else {
                    try {
                        let response = JSON.parse(xhr.responseText);

                        Alert.alert(response.message);
                    } catch {
                        Alert.alert("Внимание!", "Ошибка загрузки.");
                    }
                }
                setModalHostLoading(false);
            }
        }
    }

    const getSessionData = (host_id) => {
        setModalSessionLoading(true);

        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "hosts/sessions");
        xhr.open('GET', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send();
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 200) {
                    let response = JSON.parse(xhr.responseText);

                    response.result.forEach((item, index) => {
                        if (item.host_id == host_id){

                            setModalAvailableTime(item.available_time);
                            setModalSessionSpan(item.span);
                            return 0;
                        }
                    });
                } else {
                    try {
                        let response = JSON.parse(xhr.responseText);

                        Alert.alert(response.message);
                    } catch {
                        Alert.alert("Внимание!", "Ошибка загрузки.");
                    }
                }
                setModalSessionLoading(false);
            }
        }
    }

    const hostHandler = (host_id) => {
        setHostsModalVisible(!hostsModalVisible);
        getHost(host_id);

        setSelectedHostId(host_id);
    }

    const disableHost = () => {
        setDisableHostLoading(true);

        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "hosts/disable/" + selectedHostId);
        xhr.open('POST', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send();
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 200) {
                    getHosts();
                    
                    setHostsModalVisible(false);
                } else {
                    try {
                        let response = JSON.parse(xhr.responseText);

                        Alert.alert(response.message);
                    } catch {
                        Alert.alert("Внимание!", "Ошибка загрузки.");
                    }
                }
                setDisableHostLoading(false);
            }
        }
    }

    const HostModal = () => {
        let available_minutes = parseInt(modalAvailableTime / 60, 0);
        let span_minutes = parseInt(modalSessionSpan / 60, 0);

        available_hours = parseInt(available_minutes / 60, 0);
        available_mins = parseInt(available_minutes % 60, 0);

        span_hours = parseInt(span_minutes / 60, 0);
        span_mins = parseInt(span_minutes % 60, 0);

        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={hostsModalVisible}
                onRequestClose={() => {
                    setHostsModalVisible(!hostsModalVisible);
                }}>
                <View style={styles.modalView}>
                    {modalHostLoading || modalSessionLoading ? <ActivityIndicator size="large" style={{ marginTop: 15 }} /> : <Text style={styles.headerTitle}>{modalHeader}</Text>}
                    {modalHostLoading || modalSessionLoading ? <ActivityIndicator size="large" style={{ marginTop: 15 }} /> : <Text style={styles.headerTitle}>Игрок: {modalPlayerName}</Text>}

                    {modalSessionLoading || modalHostLoading ? <ActivityIndicator size="large" style={{ marginTop: 15 }} /> : <Text style={styles.headerTitle}>Длительность: {span_hours}ч {span_mins}м</Text>}
                    {modalSessionLoading || modalHostLoading ? <ActivityIndicator size="large" style={{ marginTop: 15 }} /> : <Text style={styles.headerTitle}>Доступно: {available_hours}ч {available_mins}м</Text>}

                    <TouchableOpacity
                        style={[styles.disablePcModalButton]}
                        onPress={() => disableHost()}>
                        {disableHostLoading ? <ActivityIndicator size="large" style={{ marginTop: 15 }} /> : <Text style={styles.hideModalButtonText}>Завершить</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.hideModalButton]}
                        onPress={() => setHostsModalVisible(!hostsModalVisible)}>
                        <Text style={styles.hideModalButtonText}>Закрыть</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
    }

    const HostsList = () => {
        return (
            <View>
                {isHostsLoading ? <ActivityIndicator size="large" style={{ marginTop: 10 }} /> : hostsList.map((host, index) => {
                    return (
                        <TouchableOpacity style={styles.userButton} onPress={() => hostHandler(host.id)}>
                            {(host.player_id == 0) ? <Image style={styles.hostButtonImage} source={require("../source/images/pc_green.png")} /> : <Image style={styles.hostButtonImage} source={require("../source/images/pc_red.png")} />}
                            <Text style={styles.userButtonUsername}>{host.name}</Text>
                            <Text style={styles.userButtonPhone}>{host.player_name}</Text>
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
            } else {
                navigation.navigate("SignIn");
            }
        });
    }, []);

    useEffect(() => {
        if (userToken != ""){
            getHosts();
        }
    }, [userToken]);

    return (
        <SafeAreaView style={{ backgroundColor: 'rgb(186, 214, 251)' }}>
            <StatusBar />
            <ScrollView style={styles.background} keyboardShouldPersistTaps='handled'>

                <View style={styles.header}>
                    <View>
                        <Text style={styles.headerTitle}>Компы</Text>
                    </View>

                    <TouchableOpacity style={styles.navButton} onPress={navHandler}>
                        <Image style={styles.navButtonImage} source={require("../source/images/icon_menu.png")} />
                    </TouchableOpacity>
                </View>

                <HostsList />

            </ScrollView>

            <HostModal />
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
    modalDataText:{
        textAlign: 'center',
        fontFamily: 'Trebuchet MS',
        fontSize: 24,
        color: '#000',
        marginTop: 10
    },
    hostButtonImage: {
        width: 30,
        height: 25,
        position: "absolute",
        top: 13,
        left: 10
    },
    userButton: {
        width: "100%",
        height: 80,
        borderBottomWidth: 1,
        borderColor: "rgb(141,157,237)"
    },
    userButtonUsername: {
        position: "absolute",
        top: 5,
        left: 50,
        fontFamily: 'Trebuchet MS',
        fontSize: 28,
        color: "black",
    },
    userButtonPhone: {
        position: "absolute",
        top: 45,
        left: 10,
        fontFamily: 'Trebuchet MS',
        fontSize: 18,
        color: "black",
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
    disablePcModalButton:{
        width: 250,
        height: 60,
        position: "absolute",
        left: "50%",
        bottom: 135,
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
});

export default HostsScreen