import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ScreenWrapper from '../../components/ScreenWrapper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import FunctionalStructure from './FunctionalStructure';
import OrgStructure from './OrgStructure';
import MyProfile from './MyProfile';
import HRHome from './HRHome';
import HomeHeader from '../../components/HomeHeader';
import colors from '../../theme';

const Tab = createBottomTabNavigator();

function openDrawerFrom(navigation) {
  let parent = navigation;
  while (parent && typeof parent.toggleDrawer !== 'function') {
    parent = parent.getParent && parent.getParent();
  }
  if (parent && typeof parent.toggleDrawer === 'function') parent.toggleDrawer();
}

export default function HRTabs() {
  return (
    <Tab.Navigator
      initialRouteName="HRHome"
      sceneContainerStyle={{ backgroundColor: 'transparent' }}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#666',
        tabBarStyle: { height: 60, paddingBottom: 6, backgroundColor: 'transparent', borderTopWidth: 0, elevation: 0 },
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'HRHome') return null;
          let name = 'circle';
          if (route.name === 'Functional') name = 'shape-outline';
          if (route.name === 'Org') name = 'office-building';
          if (route.name === 'Profile') name = 'account-circle-outline';
          return <MaterialCommunityIcons name={name} size={size} color={color} />;
        }
      })}
    >
      <Tab.Screen
        name="HRHome"
        options={{
          title: 'Home',
          tabBarButton: () => null,
          tabBarItemStyle: { display: 'none' },
        }}
        children={(props) => (
          <ScreenWrapper>
            <HomeHeader onMenu={() => openDrawerFrom(props.navigation)} showGreeting={false} />
            <View style={{ flex: 1 }}>
              <HRHome {...props} />
            </View>
          </ScreenWrapper>
        )}
      />
      <Tab.Screen
        name="Functional"
        options={{ title: 'Functional' }}
        children={(props) => (
          <ScreenWrapper>
            <HomeHeader onMenu={() => openDrawerFrom(props.navigation)} showGreeting={false} />
            <View style={{ flex: 1 }}>
              <FunctionalStructure {...props} />
            </View>
          </ScreenWrapper>
        )}
      />
      <Tab.Screen
        name="Org"
        options={{ title: 'Org' }}
        children={(props) => (
          <ScreenWrapper>
            <HomeHeader onMenu={() => openDrawerFrom(props.navigation)} showGreeting={false} />
            <View style={{ flex: 1 }}>
              <OrgStructure {...props} />
            </View>
          </ScreenWrapper>
        )}
      />
      <Tab.Screen
        name="Profile"
        options={{ title: 'My Profile' }}
        children={(props) => (
          <ScreenWrapper>
            <HomeHeader onMenu={() => openDrawerFrom(props.navigation)} showGreeting={false} />
            <View style={{ flex: 1 }}>
              <MyProfile {...props} />
            </View>
          </ScreenWrapper>
        )}
      />
    </Tab.Navigator>
  );
}
