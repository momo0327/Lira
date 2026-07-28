import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, Platform, Alert,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';
import Constants from 'expo-constants';
import { supabase } from '@/lib/supabase';

WebBrowser.maybeCompleteAuthSession();

const isExpoGo = Constants.appOwnership === 'expo';
const redirectTo = isExpoGo
  ? makeRedirectUri({ scheme: 'exp', path: 'auth/callback' })
  : makeRedirectUri({ scheme: 'lira', path: 'auth/callback' });

export default function LoginScreen() {
  const [loading, setLoading] = useState<'google' | 'apple' | null>(null);

  async function signInWith(provider: 'google' | 'apple') {
    setLoading(provider);
    try {
      await WebBrowser.coolDownAsync();
      await WebBrowser.warmUpAsync();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo, skipBrowserRedirect: true },
      });
      if (error) throw error;
      if (!data.url) throw new Error('No OAuth URL returned');

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);

      if (result.type === 'success') {
        const url = result.url;
        const fragment = url.split('#')[1] ?? '';
        const query = url.split('?')[1]?.split('#')[0] ?? '';
        const params = new URLSearchParams(fragment || query);
        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');

        if (accessToken && refreshToken) {
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (sessionError) throw sessionError;
        } else {
          Alert.alert('Sign in failed', 'Could not retrieve session. Please try again.');
        }
      }
    } catch (err: any) {
      Alert.alert('Sign in failed', err.message ?? 'Something went wrong. Please try again.');
    } finally {
      setLoading(null);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <Text style={styles.logo}>🏀</Text>
        <Text style={styles.title}>LIRA</Text>
        <Text style={styles.subtitle}>
          Find and join pickup basketball games across Sweden.
        </Text>
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity
          style={styles.googleBtn}
          onPress={() => signInWith('google')}
          disabled={!!loading}
        >
          {loading === 'google' ? (
            <ActivityIndicator color="#1A1A1A" />
          ) : (
            <>
              <Text style={styles.btnIcon}>G</Text>
              <Text style={styles.googleBtnText}>Continue with Google</Text>
            </>
          )}
        </TouchableOpacity>

        {Platform.OS === 'ios' && (
          <TouchableOpacity
            style={styles.appleBtn}
            onPress={() => signInWith('apple')}
            disabled={!!loading}
          >
            {loading === 'apple' ? (
              <ActivityIndicator color="#CCFF00" />
            ) : (
              <>
                <Text style={[styles.btnIcon, { color: '#CCFF00' }]}></Text>
                <Text style={styles.appleBtnText}>Continue with Apple</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.terms}>
        By continuing you agree to our Terms of Service and Privacy Policy.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 32,
    justifyContent: 'space-between',
    paddingVertical: 80,
  },
  top: { alignItems: 'center', gap: 16, marginTop: 40 },
  logo: { fontSize: 72 },
  title: {
    fontFamily: 'Anton_400Regular',
    fontSize: 64,
    color: '#CCFF00',
    letterSpacing: 4,
  },
  subtitle: {
    fontFamily: 'PublicSans_400Regular',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    color: '#9090A0',
  },
  buttons: { gap: 14 },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#CCFF00',
    borderRadius: 16,
    paddingVertical: 16,
    gap: 10,
  },
  googleBtnText: {
    fontFamily: 'PublicSans_600SemiBold',
    fontSize: 16,
    color: '#1A1A1A',
  },
  appleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2A2A2A',
    borderRadius: 16,
    paddingVertical: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  appleBtnText: {
    fontFamily: 'PublicSans_600SemiBold',
    fontSize: 16,
    color: '#F4F4F9',
  },
  btnIcon: {
    fontSize: 18,
    fontFamily: 'PublicSans_700Bold',
    color: '#1A1A1A',
  },
  terms: {
    fontFamily: 'PublicSans_400Regular',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    color: '#6B6B80',
  },
});
