import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AVPlaybackStatus } from 'expo-av';

export type RootStackParamList = {
  WebView: undefined;
  VideoPlayer: undefined;
};

export type WebViewScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'WebView'
>;

export type VideoPlayerScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'VideoPlayer'
>;

export interface VideoStream {
  name: string;
  url: string;
}

export interface NotificationData {
  type: 'info' | 'video' | 'welcome';
  action?: 'open_video' | 'open_webview';
  message?: string;
}

export interface PlaybackState extends AVPlaybackStatus {
  positionMillis?: number;
  durationMillis?: number;
  isPlaying?: boolean;
  isLoading?: boolean;
  volume?: number;
}
