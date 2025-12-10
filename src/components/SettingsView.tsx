
import React from 'react';
import { View, Text, Switch, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { GlassCard } from './GlassCard';
import { AppSettings } from '../types/index';
import { useTheme } from '../contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

interface SettingsViewProps {
  settings: AppSettings;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  onClose: () => void;
}

const SettingRow = ({ label, children }: { label: string, children?: React.ReactNode }) => {
  const { isDark } = useTheme();
  return (
    <View style={[styles.row, { borderBottomColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]}>
      <Text style={[styles.label, { color: isDark ? '#FFF' : '#374151' }]}>{label}</Text>
      {children}
    </View>
  );
};

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, updateSetting, onClose }) => {
  const { isDark } = useTheme();
  const textColor = isDark ? '#FFF' : '#1F2937';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: textColor }]}>
          <Ionicons name="settings-outline" size={24} color={isDark ? '#A78BFA' : '#8B5CF6'} />
          {'  '}Settings
        </Text>
        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
          <Ionicons name="close" size={24} color={isDark ? '#AAA' : '#666'} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionHeader, { color: isDark ? '#AAA' : '#6B7280' }]}>APPEARANCE</Text>
          <GlassCard noPadding intensity="medium">
            <View style={styles.cardContent}>
              <SettingRow label="Theme">
                <View style={[styles.themeToggle, { backgroundColor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.05)' }]}>
                  {(['light', 'dark', 'auto'] as const).map((t) => (
                    <TouchableOpacity
                      key={t}
                      onPress={() => updateSetting('theme', t)}
                      style={[
                        styles.themeOption,
                        settings.theme === t && { backgroundColor: isDark ? '#4B5563' : '#FFF', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 2 }
                      ]}
                    >
                      <Text style={[styles.themeText, { color: settings.theme === t ? (isDark ? '#FFF' : '#8B5CF6') : (isDark ? '#AAA' : '#666') }]}>
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </SettingRow>
              <SettingRow label="Glassmorphism Level">
                 <View style={styles.pickerContainer}>
                   <Text style={{color: textColor}}>{settings.glassmorphismLevel}</Text>
                   {/* Simplified for demo, ideally a modal picker */}
                 </View>
              </SettingRow>
            </View>
          </GlassCard>
        </View>

        {/* Translation Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionHeader, { color: isDark ? '#AAA' : '#6B7280' }]}>TRANSLATION</Text>
          <GlassCard noPadding intensity="medium">
            <View style={styles.cardContent}>
              <SettingRow label="Auto Detect Language">
                <Switch 
                  value={settings.autoDetectLanguage} 
                  onValueChange={(v) => updateSetting('autoDetectLanguage', v)}
                  trackColor={{ false: '#767577', true: '#8B5CF6' }}
                />
              </SettingRow>
              <SettingRow label="Translation Speed">
                <Text style={{color: textColor}}>{settings.translationSpeed}</Text>
              </SettingRow>
            </View>
          </GlassCard>
        </View>

        {/* Voice Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionHeader, { color: isDark ? '#AAA' : '#6B7280' }]}>VOICE & AUDIO</Text>
          <GlassCard noPadding intensity="medium">
            <View style={styles.cardContent}>
              <SettingRow label="Show Pronunciation">
                <Switch 
                  value={settings.showPronunciation} 
                  onValueChange={(v) => updateSetting('showPronunciation', v)}
                  trackColor={{ false: '#767577', true: '#8B5CF6' }}
                />
              </SettingRow>
              <SettingRow label="Auto-play Translation">
                <Switch 
                  value={settings.autoPlayTranslation} 
                  onValueChange={(v) => updateSetting('autoPlayTranslation', v)}
                  trackColor={{ false: '#767577', true: '#8B5CF6' }}
                />
              </SettingRow>
            </View>
          </GlassCard>
        </View>

        <Text style={[styles.footer, { color: isDark ? '#666' : '#999' }]}>
          TranslateAI v1.0.0 • Powered by Gemini
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  closeBtn: {
    padding: 8,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    marginLeft: 4,
    letterSpacing: 1,
  },
  cardContent: {
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
  },
  themeToggle: {
    flexDirection: 'row',
    padding: 2,
    borderRadius: 8,
  },
  themeOption: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  themeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 20,
  }
});
