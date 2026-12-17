import React from 'react';
import { View, TextInput, Platform, StyleSheet } from 'react-native';
import Icon from './Icons';
import { color, space, radius, type, shadow } from '../theme/tokens';

export default function SearchBar({ value, onChangeText, onSubmit }) {
  return (
    <View style={s.wrap}>
      <Icon name="search" size={24} color={color.text.default} />
      <TextInput
        style={s.input}
        value={value}
        onChangeText={onChangeText}
        placeholder="Search menu"
        placeholderTextColor={color.text.placeholder}
        accessibilityLabel="Search menu"
        returnKeyType="search"
        onSubmitEditing={onSubmit}
      />
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { height: 48, flexDirection: 'row', alignItems: 'center', gap: space[12], paddingHorizontal: space[16],
    backgroundColor: color.surface.default, borderRadius: radius.xl, ...shadow.sm },
  input: { flex: 1, fontFamily: 'PlusJakartaSans-Regular', fontSize: 14, color: color.text.default, padding: 0, ...(Platform.OS === 'web' ? { outlineStyle: 'none', outlineWidth: 0 } : null) },
});
