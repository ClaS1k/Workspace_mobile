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

const DocsScreen = ({ navigation }) => {
    const [docsList, setDocsList] = useState([]);
    const [isDocsLoading, setDocsLoading] = useState(false);
    const [userToken, setUserToken] = useState("");


    const goBackHandler = () => {
        navigation.navigate("Home");
    }

    const navHandler = () => {
        navigation.navigate("Navigation");
    }

    const docHandler = (invoice_id) => {
        navigation.navigate('DocsView', { invoice_id: invoice_id })
    }

    const getInvoices = () => {
        setDocsLoading(true);

        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "docs/invoice");
        xhr.open('GET', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send();
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 200) {
                    let response = JSON.parse(xhr.responseText);

                    const renderer_docs = [];

                    response.result.forEach((doc, index) => {
                        renderer_docs.push({ id: doc.id, date: doc.date, owner_id: doc.owner_id, status: doc.status, data: doc.data});
                    });

                    setDocsList(renderer_docs);
                } else {
                    try {
                        let response = JSON.parse(xhr.responseText);

                        Alert.alert(response.message);
                    } catch {
                        Alert.alert("Внимание!", "Ошибка загрузки.");
                    }
                }
                setDocsLoading(false);
            }
        }
    }

    const InvoicesList = () => {
        return(
            <View>
                {isDocsLoading ? <ActivityIndicator size="large" style={{ marginTop: 10 }} /> : docsList.map((doc, index) => {
                    return (
                        <TouchableOpacity style={styles.docButton} onPress={() => docHandler(doc.id)}>
                            <Text style={styles.docButtonNumber}>{doc.data.number}</Text>
                            <Text style={styles.docButtonDate}>{doc.data.date}</Text>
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
        if (userToken != "") {
            getInvoices();
        }
    }, [userToken]);

    return (
        <SafeAreaView style={{ backgroundColor: 'rgb(186, 214, 251)' }}>
            <StatusBar />
            <ScrollView style={styles.background} keyboardShouldPersistTaps='handled'>

                <View style={styles.header}>
                    <View>
                        <Text style={styles.headerTitle}>Документы</Text>
                    </View>

                    <TouchableOpacity style={styles.navButton} onPress={navHandler}>
                        <Image style={styles.navButtonImage} source={require("../source/images/icon_menu.png")} />
                    </TouchableOpacity>
                </View>

                <InvoicesList />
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
    docButton: {
        width: "100%",
        height: 80,
        borderBottomWidth: 1,
        borderColor: "rgb(141,157,237)"
    },
    docButtonNumber: {
        position: "absolute",
        top: 5,
        left: 10,
        fontFamily: 'Trebuchet MS',
        fontSize: 28,
        color: "black",
    },
    docButtonDate: {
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
});

export default DocsScreen