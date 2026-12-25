// src/components/Ring.js — geri sayım halkası

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '../theme';

const LENGTH = 2 * Math.PI * 86;

export default function Ring({ progress, color = colors.primary, children }) {
  return (
    <View style={styles.box}>
      <Svg width={200} height={200} style={StyleSheet.absoluteFill}>
        <Circle cx={100} cy={100} r={86} stroke={colors.border} strokeWidth={10} fill="none" />
        {progress > 0 && (
          <Circle
            cx={100} cy={100} r={86}
            stroke={color} strokeWidth={10} fill="none" strokeLinecap="round"
            strokeDasharray={[LENGTH, LENGTH]}
            strokeDashoffset={LENGTH * (1 - progress)}
            transform="rotate(-90 100 100)"
          />
        )}
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 200, height: 200, alignItems: 'center', justifyContent: 'center' },
});
