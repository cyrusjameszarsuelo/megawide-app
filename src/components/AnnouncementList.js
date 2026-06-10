import React from 'react';
import { View } from 'react-native';
import Card from './Card';

// Small number of announcements — render as plain mapped Views to avoid
// nesting VirtualizedLists inside a ScrollView. If announcements grow large,
// switch the outer container to a FlatList/SectionList and render announcements
// as the list data instead.
const MOCK = [
  { id: '1', title: 'Holiday Schedule', body: 'Company holiday next Friday.' },
  { id: '2', title: 'New HR Policy', body: 'Remote work policy updated.' },
  { id: '3', title: 'Maintenance Notice', body: 'System maintenance on Sunday.' },
];

export default function AnnouncementList() {
  return (
    <View>
      {MOCK.map(item => (
        <View key={item.id} style={{ marginBottom: 8 }}>
          <Card title={item.title} subtitle={item.body} icon="announcement" />
        </View>
      ))}
    </View>
  );
}

