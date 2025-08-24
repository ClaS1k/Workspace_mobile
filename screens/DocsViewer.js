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

const DocsViewScreen = ({ navigation, route }) => {
    const [docData, setDocData] = useState([]);
    const [isDocLoading, setDocLoading] = useState(true);
    const [userToken, setUserToken] = useState("");

    const [selectedInvoiceId, setSelectedInvoiceId] = useState(0);

    const [invoiceNumber, setInvoiceNumber] = useState(0);

    const [positionModalHeader, setPositionModalHeader] = useState("Не выбран");
    const [positionModalSelectedIndex, setPositionModalSelectedIndex] = useState(0);
    const [positionCountInput, setPositionCountInput] = useState(0); 

    const [positionModalVisible, setPositionModalVisible] = useState(false);
    const [squareModalVisible, setSquareModalVisible] = useState(false);

    const [acceptInvoiceLoading, setAcceptInvoiceLoading] = useState(false);

    const goBackHandler = () => {
        navigation.navigate("Docs");
    }

    const navHandler = () => {
        navigation.navigate("Docs");
    }

    const squareHandler = () => {
        setSquareModalVisible(!squareModalVisible);
    }

    const getInvoice = (invoice_id) => {
        setDocLoading(true);

        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "docs/invoice/" + invoice_id);
        xhr.open('GET', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send();
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 200) {
                    let response = JSON.parse(xhr.responseText);
                    
                    setInvoiceNumber(response.result.data.number);

                    setDocData(response.result);
                } else {
                    try {
                        let response = JSON.parse(xhr.responseText);

                        Alert.alert(response.message);
                    } catch {
                        Alert.alert("Внимание!", "Ошибка загрузки.");
                    }
                }
                setDocLoading(false);
            }
        }
    }

    const acceptDocument = () => {
        setAcceptInvoiceLoading(true);

        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "docs/invoice/" + docData.id);
        xhr.open('POST', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send(JSON.stringify(docData));
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 200) {
                    navigation.navigate("docs");
                } else {
                    try {
                        let response = JSON.parse(xhr.responseText);

                        Alert.alert("Внимание!", response.message);
                    } catch {
                        Alert.alert("Внимание!", "Неизвестная ошибка");
                    }
                }
                setAcceptInvoiceLoading(false);
            }
        }
    }

    const positionHandler = (index) => {
        let data = docData.data.positions[index];
        
        setPositionModalHeader(data.name);
        setPositionModalSelectedIndex(index);
        
        setPositionModalVisible(!positionModalVisible);
    }

    const PositionsList = () => {
        return(
            <ScrollView>
                {isDocLoading ? <ActivityIndicator size="large" style={{ marginTop: 10 }} /> : docData.data.positions.map((position, index) => {
                    return (
                        <TouchableOpacity style={styles.positionButton} onPress={() => positionHandler(index)}>
                            <Text style={styles.positionButtonName}>{position.name.length > 25 ? position.name.substring(0, 22) + "..." : position.name}</Text>
                            <Text style={styles.positionButtonCount}>{position.count}</Text>
                        </TouchableOpacity>
                    );
                })} 
            </ScrollView>
        );
    }

    const getCountValue = e => {
        let data = docData;

        data.data.positions[positionModalSelectedIndex].count = e.nativeEvent.text.trim();

        setDocData(data);
    }

    const PositionModal = () => {
        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={positionModalVisible}
                onRequestClose={() => {
                    setPositionModalVisible(!positionModalVisible);
                }}>
                <View style={styles.modalView}>
                    <Text style={styles.headerTitle}>{positionModalHeader}</Text>

                    <TextInput
                        placeholderTextColor="rgba(0, 0, 0, 0.5)"
                        style={styles.InputElement}
                        placeholder="Кол-во"
                        onChange={event => getCountValue(event)}
                    />
                    
                    <TouchableOpacity
                        style={[styles.hideModalButton]}
                        onPress={() => setPositionModalVisible(!positionModalVisible)}>
                        <Text style={styles.hideModalButtonText}>Закрыть</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
    }

    const SquareModal = () => {
        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={squareModalVisible}
                onRequestClose={() => {
                    setSquareModalVisible(!squareModalVisible);
                }}>
                <View style={styles.modalView}>

                    <View style={styles.squareModalButtonsContainer}>
                        <TouchableOpacity style={styles.squareModalButton} onPress={acceptDocument}>
                            <Text style={styles.squareModalButtonText}>{acceptInvoiceLoading ? <ActivityIndicator size="large" style={{ marginTop: 10 }} /> : "Принять"}</Text>
                        </TouchableOpacity>
                    </View>     


                    <TouchableOpacity
                        style={[styles.hideModalButton]}
                        onPress={() => setSquareModalVisible(!squareModalVisible)}>
                        <Text style={styles.hideModalButtonText}>Закрыть</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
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
            if (route.params.invoice_id != selectedInvoiceId){
                setSelectedInvoiceId(route.params.invoice_id);
                getInvoice(route.params.invoice_id);
            }
        }
    }, [userToken]);

    return (
        <SafeAreaView style={{ backgroundColor: 'rgb(186, 214, 251)' }}>
            <StatusBar />
            <ScrollView style={styles.background} keyboardShouldPersistTaps='handled'>

                <View style={styles.header}>
                    <View>
                        {isDocLoading ? <ActivityIndicator size="large" style={{ marginTop: 10 }} /> : <Text style={styles.headerTitle}>{invoiceNumber}</Text>}
                    </View>

                    <TouchableOpacity style={styles.navButton} onPress={navHandler}>
                        <Image style={styles.navButtonImage} source={require("../source/images/icon_back.png")} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.squareButton} onPress={squareHandler}>
                        <Image style={styles.navButtonImage} source={require("../source/images/icon_square.png")} />
                    </TouchableOpacity>
                </View>

                <PositionsList />
            </ScrollView>

            <PositionModal />
            <SquareModal />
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
    modalDataText: {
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
    positionButton: {
        width: "100%",
        height: 80,
        borderBottomWidth: 1,
        borderColor: "rgb(141,157,237)"
    },
    positionButtonName: {
        position: "absolute",
        top: 5,
        left: 10,
        fontFamily: 'Trebuchet MS',
        fontSize: 28,
        color: "black",
    },
    positionButtonCount: {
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
    disablePcModalButton: {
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
    InputElement: {
        width: "80%",
        height: 50,
        backgroundColor: "rgba(255, 255, 255, 0.3)",
        position: "absolute",
        top:100,
        left: "10%",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "rgba(0, 0, 0, 0.5)",
        fontFamily: 'Trebuchet MS',
        fontSize: 26,
        textAlign: "center",
        color: "black"
    },
    squareButton: {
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
    squareModalButton: {
        width: "100%",
        height: 60,
        borderBottomWidth: 1,
        borderColor: "rgb(141,157,237)",
        backgroundColor: "rgba(0,0,0, 0.05)"
    },
    squareModalButtonText: {
        width: "100%",
        fontFamily: 'Trebuchet MS',
        fontSize: 28,
        color: "rgb(0, 0, 0)",
        textAlign: "center",
        marginTop: 10
    },
});

export default DocsViewScreen