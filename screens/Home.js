import React, { useState, useEffect } from 'react';
import {
    Text,
    View,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Button,
    Image,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    ScrollView,
    Modal,
    Alert
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dropdown } from 'react-native-element-dropdown';

import appConfig from "../appConfig";

const HomeScreen = ({ navigation, route }) => {
    const [selectedUserId, setSelectedUserId] = useState(0);
    const [selectedUsername, setSelectedUsername] = useState("Не выбран");
    const [isUserDataLoading, setUserDataLoading] = useState(false);

    const [userBalance, setUserBalance] = useState("0 ₽");
    const [userTime, setUserTime] = useState("0ч 0м");
    const [userPoints, setUserPoints] = useState("0");
    const [banButtonText, setBanButtonText] = useState("Не доступно");
    const [notesText, setNotesText] = useState("Не доступно");

    const [amount, setAmount] = useState(0);

    const [Methodvalue, setMethodValue] = useState("cash");
    const [MethodLabel, setMethodLabel] = useState("");
    const [MethodisFocus, setMethodIsFocus] = useState(false);
    const [UsernameColor, setUsernameColor] = useState("#000");

    const [userToken, setUserToken] = useState("");

    const [depositLoading, setDepositLoading] = useState(false);
    const [productSaleLoading, setProductSaleLoading] = useState(false);
    const [banUserLoading, setBanUserLoading] = useState(false);
    const [competitionsLoading, setCompetitionsLoading] = useState(false);
    const [notesLoading, setNotesLoading] = useState(false);

    const [productsListLoading, setProductsListLoading] = useState(false);
    const [productsList, setProductsList] = useState([]);

    const [notesList, setNotesList] = useState([]);
    const [cartPositions, setCartPositions] = useState([]);
    const [competitionsList, setCompetitionsList] = useState([]);

    const [productsModalVisible, setProductModalVisible] = useState(false);
    const [userMenuModalVisible, setUserMenuModalVisible] = useState(false);
    const [competitionsModalVisible, setCompetitionsModalVisible] = useState(false);
    const [notesModalVisible, setNotesModalVisible] = useState(false);

    const [competitionAutoModalVisible, setCompetitionAutoModalVisible] = useState(false);
    const [competitionCustomModalVisible, setCompetitionCustomModalVisible] = useState(false);
    const [competitionFixedModalVisible, setCompetitionFixedModalVisible] = useState(false);

    const navHandler = () => {
        navigation.navigate("Navigation");
    }

    const notesHandler = () => {
        if(selectedUserId != 0){
            getUserNotes(selectedUserId);
        }

        setNotesModalVisible(!notesModalVisible)
        setUserMenuModalVisible(!userMenuModalVisible)
    }

    const searchHandler = () => {
        navigation.navigate("Search");
    }
    
    const competitionsHandler = () => {
        getCompetitionsList();

        setCompetitionsModalVisible(!competitionsModalVisible);
    }

    const userMenuHandler = () => {
        setUserMenuModalVisible(true);
    }

    const banUserHandler = () => {
        if (banButtonText != "Не доступно" && !banUserLoading){
            setBanUserLoading(true);

            let xhr = new XMLHttpRequest();
            let adress = encodeURI(appConfig.workspaceApiAddres + "users/ban/" + selectedUserId);
            xhr.open('POST', adress, true);
            xhr.setRequestHeader('Content-Type', 'application/json');
            xhr.setRequestHeader("auth", userToken);
            xhr.send();
            xhr.onreadystatechange = function () {
                if (xhr.readyState == 4) {
                    if(xhr.status == 200){
                        let data = JSON.parse(xhr.responseText);

                        if(data.result == "User unbanned!"){
                            setUsernameColor("#000");
                            setBanButtonText("Забанить");
                        }else{
                            setUsernameColor("rgb(255, 0, 0)");
                            setBanButtonText("Разбанить");
                        }
                    }
                    setBanUserLoading(false);
                }
            }
        }
    }

    const competitionHandler = (index) => {
        console.log(JSON.stringify(competitionsList[index]));
        
        
    }

    const UserMenuModal = () => {
        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={userMenuModalVisible}
                onRequestClose={() => {
                    setUserMenuModalVisible(!userMenuModalVisible);
                }}>
                <View style={styles.modalView}>
                    
                    <View style={styles.userModalButtonsContainer}>
                        <TouchableOpacity style={styles.userModalButton} onPress={banUserHandler}>
                                <Text style={styles.userModalButtonText}>{banUserLoading ? <ActivityIndicator size="large" style={{ marginTop: 10 }} /> : banButtonText }</Text>
                        </TouchableOpacity>
                            <TouchableOpacity style={styles.userModalButton} onPress={notesHandler}>
                            <Text style={styles.userModalButtonText}>{notesText}</Text>
                        </TouchableOpacity>
                    </View>                    

                    <TouchableOpacity
                        style={[styles.hideModalButton]}
                        onPress={() => setUserMenuModalVisible(!userMenuModalVisible)}>
                        <Text style={styles.hideModalButtonText}>Закрыть</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
    }

    const CompetitionsModal = () => {
        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={competitionsModalVisible}
                onRequestClose={() => {
                    setCompetitionsModalVisible(!competitionsModalVisible);
                }}>
                <View style={styles.modalView}>

                    <ScrollView style={styles.productsModalList}>
                        {competitionsLoading ? <ActivityIndicator size="large" style={{ marginTop: 20 }} /> : competitionsList.map((competition, index) => {
                            return (
                                <TouchableOpacity style={styles.addProductButton} onPress={() => competitionHandler(index)}>
                                    <Text style={styles.addProductName}>{competition.name.length > 21 ? competition.name.substr(0, 21) + "..." : competition.name}</Text>
                                    <Text style={styles.addProductPrice}>{competition.description.length > 31 ? competition.description.substr(0, 31) + "..." : competition.description}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>

                    <TouchableOpacity
                        style={[styles.hideModalButton]}
                        onPress={() => setCompetitionsModalVisible(!competitionsModalVisible)}>
                        <Text style={styles.hideModalButtonText}>Закрыть</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
    }

    const CompetitionAutoModal = () => {
        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={competitionAutoModalVisible}
                onRequestClose={() => {
                    setCompetitionAutoModalVisible(!competitionAutoModalVisible);
                }}>
                <View style={styles.modalView}>

                    <TouchableOpacity
                        style={[styles.hideModalButton]}
                        onPress={() => setCompetitionAutoModalVisible(!competitionAutoModalVisible)}>
                        <Text style={styles.hideModalButtonText}>Закрыть</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
    }

    const CompetitionCustomModal = () => {
        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={competitionCustomModalVisible}
                onRequestClose={() => {
                    setCompetitionCustomModalVisible(!competitionCustomModalVisible);
                }}>
                <View style={styles.modalView}>

                    <TouchableOpacity
                        style={[styles.hideModalButton]}
                        onPress={() => setCompetitionCustomModalVisible(!competitionCustomModalVisible)}>
                        <Text style={styles.hideModalButtonText}>Закрыть</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
    }

    const CompetitionFixedModal = () => {
        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={competitionFixedModalVisible}
                onRequestClose={() => {
                    setCompetitionFixedModalVisible(!competitionFixedModalVisible);
                }}>
                <View style={styles.modalView}>

                    <TouchableOpacity
                        style={[styles.hideModalButton]}
                        onPress={() => setCompetitionFixedModalVisible(!competitionFixedModalVisible)}>
                        <Text style={styles.hideModalButtonText}>Закрыть</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
    }

    const NotesMenuModal = () => {
        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={notesModalVisible}
                onRequestClose={() => {
                    setNotesModalVisible(!notesModalVisible);
                }}>
                <View style={styles.modalView}>
                    <ScrollView style={styles.productsModalList}>

                        {notesLoading ? <ActivityIndicator size="large" style={{ marginTop: 10 }} /> : notesList.map((note, index) => {
                            return (
                                <View style={styles.noteContainer}>
                                    <Text style={styles.noteText}>{note.text}</Text>
                                </View>
                            );
                        })}

                    </ScrollView>

                    <TouchableOpacity
                        style={[styles.hideModalButton]}
                        onPress={() => {
                            setNotesModalVisible(!notesModalVisible)
                            setUserMenuModalVisible(!userMenuModalVisible)
                        }}>
                        <Text style={styles.hideModalButtonText}>Назад</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
    }

    const getUserData = (user_id) => {
        setUserDataLoading(true);

        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "users/" + user_id);
        xhr.open('GET', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send();
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 200) {
                    let response = JSON.parse(xhr.responseText);

                    if(response.result.banned){
                        setUsernameColor("rgb(255, 0, 0)");
                        setBanButtonText("Разбанить");
                    }else{
                        setUsernameColor("#000");
                        setBanButtonText("Забанить");
                    }

                    setNotesText("Заметки");

                    setSelectedUsername(response.result.username);
                    setUserBalance(response.result.balance.money + " ₽");
                    setUserTime(response.result.time);
                    setUserPoints(response.result.balance.points);
                    setSelectedUserId(user_id);
                }

                setUserDataLoading(false);
            }
        }
    }

    const getUserNotes = (user_id) =>{
        setNotesLoading(true);

        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "users/notes/" + user_id);
        xhr.open('GET', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send();
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 200) {
                    let data = JSON.parse(xhr.responseText);

                    let notes_list = [];
                    data.result.forEach(item => notes_list.push(item));

                    setNotesList(notes_list.reverse());
                }

                setNotesLoading(false);
            }
        }
    }

    const UsernameHeader = () => {
        return(
            <View>
                {isUserDataLoading ? <ActivityIndicator size="large" style={{ marginTop: 15 }} /> : <TouchableOpacity onPress={userMenuHandler}><Text style={[styles.headerTitle, { color: UsernameColor }]}>{selectedUsername}</Text></TouchableOpacity>}
            </View>
        );
    }

    const PrimaryUserData = () => {
        return(
            <View style={styles.primaryDataContainer}>
                <View style={styles.balanceContainer}>
                    <Image style={styles.primaryContainerIcon} source={require("../source/images/icon_money.png")} />
                    {isUserDataLoading ? <ActivityIndicator size="large" style={{ marginTop: 100 }} /> : <Text style={styles.primaryContainerValue}>{userBalance}</Text>}
                </View>
                <View style={styles.timeContainer}>
                    <Image style={styles.primaryContainerIcon} source={require("../source/images/icon_time.png")} />
                    {isUserDataLoading ? <ActivityIndicator size="large" style={{ marginTop: 100 }} /> : <Text style={styles.primaryContainerValue}>{userTime}</Text>}
                </View>
                <TouchableOpacity style={styles.pointsContainer} onPress={competitionsHandler}>
                    <Image style={styles.primaryContainerIcon} source={require("../source/images/icon_tokens.png")} />
                    {isUserDataLoading ? <ActivityIndicator size="large" style={{ marginTop: 100 }} /> : <Text style={styles.primaryContainerValue}>{userPoints}</Text>}
                </TouchableOpacity>
            </View>
        );
    }

    const getAmountValue = e => {
        setAmount(e.nativeEvent.text.trim());
    }

    const DropdownMethodComponent = () => {
        const data = [
            { label: 'Наличные', value: 'cash' },
            { label: 'Карта', value: 'card' },
            { label: 'Возврат карта', value: 'payback_cash' },
            { label: 'Возврат нал', value: 'payback_card' },
        ]

        return (
            <View style={styles.container}>
                <Dropdown
                    style={styles.dropdown}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.selectedTextStyle}
                    data={data}
                    search={false}
                    maxHeight={300}
                    placeholder={MethodLabel == "" ? "Наличные" : MethodLabel}
                    value={Methodvalue}
                    valueField={MethodLabel == "" ? "Наличные" : MethodLabel}
                    labelField={MethodLabel == "" ? "Наличные" : MethodLabel}
                    onChange={item => {
                        setMethodValue(item.value);
                        setMethodLabel(item.label);
                        setMethodIsFocus(false);
                    }}
                    renderItem={(item) => {
                        return(
                            <View style={styles.itemContainerStyle}>
                                <Text style={styles.itemTextStyle}>{item.label}</Text>
                            </View>
                        );
                    }}
                />
            </View>
        );
    }

    const CartData = () => {
        return (
            <ScrollView style={styles.cartDataContainer}>
                {cartPositions.length == 0 ? <Text style={styles.cartDataPostion}>Корзина пуста</Text> : cartPositions.map((item) => {
                    return(
                        <View
                            onTouchStart={e => this.touchX = e.nativeEvent.pageX}
                            onTouchEnd={e => {
                                if (this.touchX - e.nativeEvent.pageX < 10)
                                    productHandler(item.id);

                                if (this.touchX - e.nativeEvent.pageX > -10){
                                    productRemoveHandler(item.id);  
                                }     
                            }}>
                            <Text style={styles.cartDataPostion}>- {item.name} x{item.count}</Text>
                        </View>
                    );
                })}
            </ScrollView>
        );
    }

    const productRemoveHandler = async (product_id) => {
        let cart_positions = [...cartPositions];
        let products_list = [...productsList];

        let is_ready = false;

        cart_positions.forEach((position, index) => {
            if (position.id == product_id) {
                cart_positions[index].count--;

                if (cart_positions[index].count == 0){
                    cart_positions.splice(index, 1);
                }

                setCartPositions(cart_positions);
                is_ready = true;
                return;
            }
        });

        setCartPositions(cart_positions);
    }

    const productHandler = async (product_id) => {
        let cart_positions = [...cartPositions];
        let products_list = [...productsList];

        let is_ready = false;

        cart_positions.forEach((position, index) => {
            if (position.id == product_id){
                cart_positions[index].count++;
                setCartPositions(cart_positions);
                is_ready = true;
                return;
            }
        });

        if (is_ready){
            return;
        }

        let cart_position = {
            id: product_id,
            count: 1
        }

        products_list.forEach((item) => {
            if(item.id == product_id){
                cart_position.name = item.name;
                return;
            }
        });

        cart_positions.push(cart_position);

        setCartPositions(cart_positions);
    }

    const saleHandler = async () => {
        if (amount != 0 && !depositLoading){
            setDepositLoading(true);

            if (route.params === undefined || selectedUsername == "Не выбран"){
                setDepositLoading(false);
                Alert.alert("Внимание!", "Пользователь не выбран.");
                return;
            }

            let body = {
                user_id: route.params.user_id,
                amount: amount,
                method: Methodvalue,
                fiscal: true
            }

            let xhr = new XMLHttpRequest();
            let adress = encodeURI(appConfig.workspaceApiAddres + "payments/create");
            xhr.open('POST', adress, true);
            xhr.setRequestHeader('Content-Type', 'application/json');
            xhr.setRequestHeader("auth", userToken);
            xhr.send(JSON.stringify(body));
            xhr.onreadystatechange = function () {
                if (xhr.readyState == 4) {
                    if(xhr.status == 200){
                        resetCart();
                        getUserData(route.params.user_id);
                    }else{
                        try {
                            let response = JSON.parse(xhr.responseText);

                            Alert.alert("Внимание!", response.message);
                        } catch {
                            Alert.alert("Внимание!", "Неизвестная ошибка");
                        }
                    }

                    setDepositLoading(false);
                }
            }
        }

        if (cartPositions.length != 0 && !productSaleLoading){
            setProductSaleLoading(true);
            let cart_positions = [...cartPositions];
            let cartProdList = [];

            cart_positions.forEach((item) => {
                cartProdList.push({
                    product_id: item.id,
                    count: item.count
                });
            });

            let body = {
                user_id: route.params.user_id,
                discount: 0,
                products: cartProdList
            }

            if (!depositLoading){
                let xhr = new XMLHttpRequest();
                let adress = encodeURI(appConfig.workspaceApiAddres + "orders/create");
                xhr.open('POST', adress, true);
                xhr.setRequestHeader('Content-Type', 'application/json');
                xhr.setRequestHeader("auth", userToken);
                xhr.send(JSON.stringify(body));
                xhr.onreadystatechange = function () {
                    if (xhr.readyState == 4) {
                        if (xhr.status == 200) {
                            getUserData(route.params.user_id);
                        } else {
                            try {
                                let response = JSON.parse(xhr.responseText);

                                Alert.alert("Внимание!", response.message);
                            } catch {
                                Alert.alert("Внимание!", "Неизвестная ошибка");
                            }
                        }
                    }

                    setProductSaleLoading(false);
                }
            }else{
                let interval = setInterval(() => {
                    if (!depositLoading){

                        let xhr = new XMLHttpRequest();
                        let adress = encodeURI(appConfig.workspaceApiAddres + "orders/create");
                        xhr.open('POST', adress, true);
                        xhr.setRequestHeader('Content-Type', 'application/json');
                        xhr.setRequestHeader("auth", userToken);
                        xhr.send(JSON.stringify(body));
                        xhr.onreadystatechange = function () {
                            if (xhr.readyState == 4) {
                                if (xhr.status == 200) {
                                    resetCart();
                                }else{
                                    try {
                                        let response = JSON.parse(xhr.responseText);

                                        Alert.alert("Внимание!", response.message);
                                    } catch {
                                        Alert.alert("Внимание!", "Неизвестная ошибка");
                                    }
                                }
                            }

                            setProductSaleLoading(false);
                        }

                        clearInterval(interval);
                    }
                }, 500);
            }
        }
    }

    const ProductsModal = () => {
        return(
            <Modal
                animationType="slide"
                transparent={true}
                visible={productsModalVisible}
                onRequestClose={() => {
                    setProductModalVisible(!productsModalVisible);
                }}>
                <View style={styles.modalView}>

                    <ScrollView style={styles.productsModalList}>
                        {productsListLoading ? <ActivityIndicator size="large" style={{ marginTop: 20 }} /> : productsList.map((product, index) => {
                            if (product.count != 0){
                                return (
                                    <TouchableOpacity style={styles.addProductButton} onPress={() => productHandler(product.id)}>
                                        <Text style={styles.addProductName}>{product.name.length > 21 ? product.name.substr(0, 21) + "..." : product.name}</Text>
                                        <Text style={styles.addProductPrice}>{product.price} ₽</Text>
                                    </TouchableOpacity>
                                );
                            }
                        })}
                    </ScrollView>
                    
                    <TouchableOpacity
                        style={[styles.hideModalButton]}
                        onPress={() => setProductModalVisible(!productsModalVisible)}>
                        <Text style={styles.hideModalButtonText}>Закрыть</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
    }

    const showProductsModal = () => {
        if (!productsListLoading){
            getProductsList();
        }
        setProductModalVisible(true);
    }

    const getProductsList = () => {
        setProductsListLoading(true);

        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "products");
        xhr.open('GET', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send();
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                
                if (xhr.status == 200) {
                    let response = JSON.parse(xhr.responseText);

                    const renderer_products = [];

                    response.result.forEach((product, index) => {
                        renderer_products.push({ id: product.id, name:product.name, group:product.group, count:product.count, price:product.price, purchase_price:product.purchase_price });
                    });

                    setProductsList(renderer_products);
                }else{
                    try {
                        let response = JSON.parse(xhr.responseText);

                        Alert.alert(response.message);
                    } catch {
                        Alert.alert("Внимание!", "Ошибка загрузки.");
                    }
                }

                setProductsListLoading(false);
            }
        }
    }

    const getCompetitionsList = () => {
        setCompetitionsLoading(true);

        let xhr = new XMLHttpRequest();
        let adress = encodeURI(appConfig.workspaceApiAddres + "competitions");
        xhr.open('GET', adress, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader("auth", userToken);
        xhr.send();
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {

                if (xhr.status == 200) {
                    let response = JSON.parse(xhr.responseText);

                    const renderer_competitions = [];

                    response.result.forEach((competition, index) => {
                        renderer_competitions.push({ 
                            id: competition.id,
                            name: competition.name, 
                            description: competition.description, 
                            type: competition.reward_type, 
                            rangeType: competition.reward_range_type,
                            rangeMin: competition.reward_range_min,
                            rangeMax: competition.reward_range_max
                        });
                    });

                    setCompetitionsList(renderer_competitions);
                } else {
                    try {
                        let response = JSON.parse(xhr.responseText);

                        Alert.alert(response.message);
                    } catch {
                        Alert.alert("Внимание!", "Ошибка загрузки.");
                    }
                }

                setCompetitionsLoading(false);
            }
        }
    }

    const resetCart = () => {
        setCartPositions([]);
    }

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            if (route.params !== undefined) {
                if (route.params.user_id) {
                    getUserData(route.params.user_id);
                }
            }
        });

        return unsubscribe;
    }, [route]);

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
        console.log(JSON.stringify(cartPositions));
    }, [cartPositions]);

    return (
        <SafeAreaView style={{ backgroundColor: 'rgb(186, 214, 251)' }}>
            <StatusBar />
            <View style={styles.background} keyboardShouldPersistTaps='handled'>

                <View style={styles.header}>
                    <UsernameHeader />

                    <TouchableOpacity style={styles.navButton} onPress={navHandler}>
                        <Image style={styles.navButtonImage} source={require("../source/images/icon_menu.png")} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.searchButton} onPress={searchHandler}>
                        <Image style={styles.navButtonImage} source={require("../source/images/icon_search.png")} />
                    </TouchableOpacity>
                </View>

                <PrimaryUserData />

                <View style={styles.AmountInputContainer}>
                    <TextInput
                        placeholderTextColor="rgba(0, 0, 0, 0.5)"
                        style={styles.InputElement}
                        placeholder="Сумма"
                        keyboardType="number-pad"
                        onChange={event => getAmountValue(event)}
                    />
                </View>

                <View style={styles.PaymentMethodInputContainer}>
                    <DropdownMethodComponent />
                </View>

                <CartData />

                <View style={styles.bottomControls}>
                    <TouchableOpacity style={styles.clearCartButton} onPress={resetCart}>
                        {!productSaleLoading ? <Image style={styles.BottomControlsImage} source={require("../source/images/icon_reset.png")} /> : <ActivityIndicator size="large" style={{ marginTop: 10 }} />}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.saleButton} onPress={saleHandler}>
                        {!depositLoading ? <Text style={styles.saleButtonText}>Продать</Text> : <ActivityIndicator size="large" style={{ marginTop: 10 }} />}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.editCartButton} onPress={showProductsModal}>
                        {!productSaleLoading ? <Image style={styles.BottomControlsImage} source={require("../source/images/icon_cart.png")} /> : <ActivityIndicator size="large" style={{ marginTop: 10 }} />}
                    </TouchableOpacity>
                </View>

                <ProductsModal />
                <UserMenuModal />
                <CompetitionsModal />
                <NotesMenuModal />

                <CompetitionAutoModal />
                <CompetitionCustomModal />
                <CompetitionFixedModal />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    background: {
        width: '100%',
        height: '100%',
        backgroundColor: 'rgb(186, 214, 251)'
    },
    header:{
        width:"100%",
        height:70,
        position:"absolute",
        top:0,
        left:0,
        borderBottomWidth: 2,
        borderColor: "rgb(141,157,237)" 
    },
    navButton:{
        width:50,
        height:50,
        position:"absolute",
        top: 10,
        left: 10
    },
    searchButton:{
        width: 50,
        height: 50,
        position: "absolute",
        top: 10,
        right: 10
    },
    navButtonImage:{
        width: 50,
        height: 50,
        position: "absolute",
        top: 0,
        left: 0
    },
    headerTitle:{
        textAlign: 'center',
        fontFamily: 'Trebuchet MS',
        fontSize: 24,
        marginTop: 18
    },
    primaryDataContainer:{
        width:"100%",
        height:150,
        position:"absolute",
        top:80,
        left:0
    },
    balanceContainer:{
        width:"30%",
        height:"100%",
        position:"absolute",
        top:0,
        left:"2.5%"
    },
    timeContainer: {
        width: "30%",
        height: "100%",
        position: "absolute",
        top: 0,
        left: "35%"
    },
    pointsContainer:{
        width: "30%",
        height: "100%",
        position: "absolute",
        top: 0,
        left: "67.5%"
    },
    primaryContainerIcon:{
        width: 70,
        height:70,
        position:"absolute",
        top:10,
        left:"50%",
        marginLeft:-35
    },
    primaryContainerValue:{
        width:"100%",
        textAlign: 'center',
        fontFamily: 'Trebuchet MS',
        fontSize: 20,
        color: '#000',
        position:"absolute",
        top:100,
        left:0
    },
    AmountInputContainer: {
        width: "100%",
        height: 70,
        position: "absolute",
        top: 230,
        left: 0
    },
    PaymentMethodInputContainer: {
        width: "100%",
        height: 70,
        position: "absolute",
        top: 300,
        left: 0
    },
    InputElement:{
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
    placeholderStyle: {
        fontFamily: 'Trebuchet MS',
        fontSize: 26,
        textAlign: "center",
        color: "rgba(0, 0, 0, 0.8)"
    },
    selectedTextStyle: {
        fontFamily: 'Trebuchet MS',
        fontSize: 26,
        textAlign: "center",
        color: "rgba(0, 0, 0, 0.8)"
    },
    dropdown: {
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
    },
    itemContainerStyle:{
        width:"100%",
        height:50,
        backgroundColor: "white",
        borderBottomWidth: 1,
        borderColor: "rgb(141,157,237)" 
    },
    itemTextStyle: {
        fontFamily: 'Trebuchet MS',
        fontSize: 26,
        marginTop:5,
        textAlign: "center",
        color: "rgba(0, 0, 0, 0.8)",
    },
    cartDataContainer:{
        width: "100%",
        height: 210,
        position: "absolute",
        top: 390,
        left: 0,
        borderTopWidth: 2,
        borderBottomWidth: 2,
        borderColor: "rgb(141,157,237)"
    },
    cartDataPostion:{
        fontFamily: 'Trebuchet MS',
        fontSize: 22,
        marginLeft: 7,
        marginTop:7,
        textAlign: "left",
        color: "rgba(0, 0, 0, 0.8)",
    },
    saleButton: {
        width: 200,
        height: 60,
        position: "absolute",
        left: "50%",
        bottom: 50,
        marginLeft: -100,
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
    bottomControls:{
        width: "100%",
        height: 160,
        position: "absolute",
        bottom: 0,
        left: 0
    },
    clearCartButton:{
        width: 60,
        height: 60,
        position: "absolute",
        left: "50%",
        bottom: 50,
        marginLeft: -170,
        backgroundColor: "rgb(141, 157, 237)",
        borderRadius: 15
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
    BottomControlsImage:{
        width: 40,
        height: 40,
        position: "absolute",
        top: 10,
        left: 10
    },
    modalView: {
        width:"100%",
        height:630,
        backgroundColor: 'white',
        borderRadius: 20,
        borderWidth:2,
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
        backgroundColor: 'rgb(186, 214, 251)',
        position:"absolute",
        bottom:-10,
        left:0,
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
    addProductButton:{
        width: "100%",
        height: 80,
        borderBottomWidth: 1,
        borderColor: "rgb(141,157,237)",
        backgroundColor: "rgba(0,0,0, 0.05)" 
    },
    productsModalList:{
        width:"100%",
        height:"75%",
        position:"absolute",
        top:0,
        left:0,
        borderBottomWidth: 2,
        borderColor: "rgb(141,157,237)" 
    },
    addProductName: {
        position: "absolute",
        top: 5,
        left: 10,
        fontFamily: 'Trebuchet MS',
        fontSize: 28,
        color: "black",
    },
    addProductPrice: {
        position: "absolute",
        top: 45,
        left: 10,
        fontFamily: 'Trebuchet MS',
        fontSize: 18,
        color: "black",
    },
    userModalButton:{
        width: "100%",
        height: 60,
        borderBottomWidth: 1,
        borderColor: "rgb(141,157,237)",
        backgroundColor: "rgba(0,0,0, 0.05)" 
    },
    userModalButtonText:{
        width: "100%",
        fontFamily: 'Trebuchet MS',
        fontSize: 28,
        color: "rgb(0, 0, 0)",
        textAlign: "center",
        marginTop: 10
    },
    noteContainer:{
        width:"100%",
        height:180,
        borderBottomWidth: 1,
        borderColor: "rgb(141,157,237)",
        backgroundColor: "rgba(0,0,0, 0.05)"
    },
    noteText:{
        position: "absolute",
        top: 5,
        left: 10,
        fontFamily: 'Trebuchet MS',
        fontSize: 28,
        color: "black",
    }
});

export default HomeScreen