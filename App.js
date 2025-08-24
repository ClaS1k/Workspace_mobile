import 'react-native-gesture-handler';

import { NavigationContainer, useRoute } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import React from 'react';

import HomeScreen from "./screens/Home";
import SignInScreen from "./screens/SignIn";
import NavigationScreen from "./screens/Navigation";
import SearchScreen from "./screens/Search";
import HostsScreen from "./screens/Hosts";
import QrScreen from './screens/Qr';
import ShiftScreen from './screens/Shift';
import DocsScreen from './screens/Docs';
import DocsViewScreen from './screens/DocsViewer';

const Stack = createNativeStackNavigator();

const App = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator
                screenOptions={{
                    headerShown: false
                }}>
                <Stack.Screen
                    name="SignIn"
                    component={SignInScreen}
                />
                <Stack.Screen
                    name="Home"
                    component={HomeScreen}
                />
                <Stack.Screen
                    name="Navigation"
                    component={NavigationScreen}
                />
                <Stack.Screen
                    name="Search"
                    component={SearchScreen}
                />
                <Stack.Screen
                    name="Hosts"
                    component={HostsScreen}
                />
                <Stack.Screen
                    name="Shift"
                    component={ShiftScreen}
                />
                <Stack.Screen
                    name="Qr"
                    component={QrScreen}
                />
                <Stack.Screen
                    name="Docs"
                    component={DocsScreen}
                />
                <Stack.Screen
                    name="DocsView"
                    component={DocsViewScreen}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default App;