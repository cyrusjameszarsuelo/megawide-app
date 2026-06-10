import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { SafeAreaView } from 'react-native-safe-area-context';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import BottomTabs from './BottomTabs';
import DrawerContent from './DrawerContent';
import HRTabs from '../screens/human-resources/HRTabs';
import ManageDescription from '../screens/human-resources/ManageDescription';
import BannerManageScreen from '../screens/Banner/BannerManageScreen';
import ManageContentsScreen from '../screens/ManageContentsScreen';
import ArticleManageScreen from '../screens/Articles/ArticleManageScreen';
import { ImageBackground, StyleSheet } from 'react-native';

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

function MainStack() {
  return (
    <Stack.Navigator initialRouteName="Welcome" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={wrapScreen('Login', LoginScreen)} />
      <Stack.Screen name="Welcome" component={wrapScreen('Welcome', WelcomeScreen)} />
      <Stack.Screen name="ManageDescription" component={wrapScreen('ManageDescription', ManageDescription)} />
      <Stack.Screen name="Home" component={BottomTabs} />
    </Stack.Navigator>
  );
}

function ManageContentsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="ManageContentsHome"
        component={wrapScreen('ManageContentsHome', ManageContentsScreen)}
        options={{ title: 'Manage Contents' }}
      />
      <Stack.Screen
        name="BannerManage"
        component={wrapScreen('BannerManage', BannerManageScreen)}
        options={{ title: 'Banners' }}
      />
      <Stack.Screen
        name="ArticleManage"
        component={wrapScreen('ArticleManage', ArticleManageScreen)}
        options={{ title: 'Articles' }}
      />
    </Stack.Navigator>
  );
}

// Screens that should NOT be wrapped in SafeAreaView
const NO_SAFE_AREA = ['Login', 'Welcome'];

function wrapScreen(name, Component) {
  return function Wrapped(props) {
    if (NO_SAFE_AREA.includes(name)) return <Component {...props} />;
    return (
      <ImageBackground
        style={styles.bg}
        source={require('../../assets/images/bg-image.png')}
        imageStyle={{ resizeMode: 'cover' }}
        blurRadius={10}
      >
        <SafeAreaView style={{ flex: 1 }}>
          <Component {...props} />
        </SafeAreaView>
      </ImageBackground>
    );
  };
}

export default function AppNavigator() {
  return (
    <Drawer.Navigator screenOptions={{ headerShown: false, drawerPosition: 'right' }} drawerContent={(props) => <DrawerContent {...props} />}>
      <Drawer.Screen name="Main" component={MainStack} options={{ title: 'Menu' }} />
      <Drawer.Screen name="HumanResources" component={HRTabs} options={{ title: 'Human Resources' }} />
      <Drawer.Screen name="ManageContents" component={ManageContentsStack} options={{ title: 'Manage Contents' }} />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
    bg: {
        flex: 1,
    },
});
