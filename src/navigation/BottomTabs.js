import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import colors from '../theme';
import ScreenWrapper from '../components/ScreenWrapper';

const Tab = createBottomTabNavigator();

function Placeholder({ label }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>{label}</Text>
    </View>
  );
}

export default function BottomTabs() {
  return (
    <Tab.Navigator
      sceneContainerStyle={{ backgroundColor: 'transparent' }}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#666',
        tabBarStyle: {
          height: 60,
          paddingBottom: 6,
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          elevation: 0,
          display: (route.name === 'Dashboard' || route.name === 'Profile') ? 'none' : 'flex',
        },
        tabBarIcon: ({ color, size }) => {
          let name = 'circle';
          if (route.name === 'Dashboard') name = 'home-outline';
          if (route.name === 'Directory') name = 'account-group-outline';
          if (route.name === 'Profile') name = 'account-circle-outline';
          return <MaterialCommunityIcons name={name} size={size} color={color} />;
        }
      })}
    >
      <Tab.Screen
        name="Dashboard"
        options={{ title: 'Home' }}
        children={(props) => (
          <ScreenWrapper>
            <HomeScreen {...props} />
          </ScreenWrapper>
        )}
      />
      <Tab.Screen
        name="Directory"
        children={(props) => (
          <ScreenWrapper>
            <Placeholder {...props} label="Directory" />
          </ScreenWrapper>
        )}
      />
      <Tab.Screen
        name="Profile"
        children={(props) => (
          <ScreenWrapper>
            <ProfileScreen {...props} />
          </ScreenWrapper>
        )}
      />
    </Tab.Navigator>
  );
}
