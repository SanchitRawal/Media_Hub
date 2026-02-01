import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  SafeAreaView,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Video, AVPlaybackStatus } from 'expo-av';
import * as ScreenOrientation from 'expo-screen-orientation';
import {
  VIDEO_STREAMS,
  STREAM_NAMES,
  VIDEO_PLAYER_SETTINGS,
  COLORS,
} from '../constants';

const AVAILABLE_STREAMS = [
  { name: STREAM_NAMES.primary, url: VIDEO_STREAMS.primary },
  { name: STREAM_NAMES.secondary, url: VIDEO_STREAMS.secondary },
  { name: STREAM_NAMES.tertiary, url: VIDEO_STREAMS.tertiary },
];

function VideoPlayerScreen() {
  const navigation = useNavigation();
  const videoRef = useRef<Video>(null);
  const [status, setStatus] = useState<any>(null);
  const [currentStreamIndex, setCurrentStreamIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const screenHeight = Dimensions.get('window').height;
  const screenWidth = Dimensions.get('window').width;

  useEffect(() => {
    // Lock to portrait on mount
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT);

    return () => {
      // Unlock on unmount
      ScreenOrientation.unlockAsync();
    };
  }, []);

  // Auto-hide controls after 5 seconds
  const handleControlsShow = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current as unknown as number);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      setShowControls(false);
    }, VIDEO_PLAYER_SETTINGS.controlsAutoHideDelay);
  };

  const handlePlayPause = () => {
    handleControlsShow();
    if (status?.isPlaying) {
      videoRef.current?.pauseAsync();
    } else {
      videoRef.current?.playAsync();
    }
  };

  const handleMute = async () => {
    handleControlsShow();
    if (!status) return;

    const isMuted = status.volume === 0;
    await videoRef.current?.setVolumeAsync(isMuted ? 1 : 0);
  };

  const handleSeek = async (amount: number) => {
    handleControlsShow();
    if (!status || status.durationMillis === undefined) return;

    const newPosition = Math.max(
      0,
      Math.min(
        status.positionMillis + amount * 1000,
        status.durationMillis
      )
    );

    await videoRef.current?.setPositionAsync(newPosition);
  };

  const handleSkip = async (direction: 'forward' | 'backward') => {
    handleControlsShow();
    if (!status || status.durationMillis === undefined) return;

    const skipAmount =
      direction === 'forward'
        ? VIDEO_PLAYER_SETTINGS.skipForwardSeconds
        : -VIDEO_PLAYER_SETTINGS.skipBackwardSeconds;
    const newPosition = Math.max(
      0,
      Math.min(
        status.positionMillis + skipAmount * 1000,
        status.durationMillis
      )
    );

    await videoRef.current?.setPositionAsync(newPosition);
  };

  const handleFullscreen = async () => {
    handleControlsShow();
    if (isFullscreen) {
      setIsFullscreen(false);
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT);
    } else {
      setIsFullscreen(true);
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    }
  };

  const switchStream = async (index: number) => {
    if (currentStreamIndex === index) return;

    try {
      console.log(`[v0] Switching to ${AVAILABLE_STREAMS[index].name}`);
      const currentPosition = status?.positionMillis || 0;

      setCurrentStreamIndex(index);
      await videoRef.current?.pauseAsync();

      // Simulate stream switch delay
      setTimeout(() => {
        videoRef.current?.playAsync();
      }, 1000);

      Alert.alert('Stream Switched', `Now playing: ${AVAILABLE_STREAMS[index].name}`);
    } catch (error) {
      console.log('[v0] Error switching stream:', error);
      Alert.alert('Error', 'Failed to switch stream');
    }
  };

  const formatTime = (milliseconds: number): string => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const isMuted = status?.volume === 0;
  const isPlaying = status?.isPlaying;
  const currentTime = status?.positionMillis || 0;
  const duration = status?.durationMillis || 0;
  const progress = duration > 0 ? currentTime / duration : 0;

  const videoContainerStyle = isFullscreen
    ? {
        width: screenHeight,
        height: screenWidth,
        backgroundColor: '#000',
      }
    : {
        backgroundColor: '#000',
      };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        scrollEnabled={!isFullscreen}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Video Player Container */}
        <View style={videoContainerStyle}>
          <TouchableOpacity
            activeOpacity={1}
            onPress={handleControlsShow}
            style={styles.videoTouchable}
          >
            <Video
              ref={videoRef}
              source={{ uri: AVAILABLE_STREAMS[currentStreamIndex].url }}
              style={styles.video}
              onPlaybackStatusUpdate={setStatus}
              useNativeControls={false}
              resizeMode={'contain' as any}
              progressUpdateIntervalMillis={VIDEO_PLAYER_SETTINGS.progressUpdateInterval}
            />

            {/* Loading Indicator */}
            {status?.isLoading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.surface} />
                <Text style={styles.loadingText}>Loading...</Text>
              </View>
            )}

            {/* Custom Controls Overlay */}
            {showControls && (
              <View style={styles.controlsOverlay}>
                {/* Top Controls */}
                <View style={styles.topControls}>
                  <Text style={styles.streamTitle}>
                    {AVAILABLE_STREAMS[currentStreamIndex].name}
                  </Text>
                  <TouchableOpacity onPress={handleFullscreen}>
                    <Text style={styles.fullscreenIcon}>
                      {isFullscreen ? '⛶' : '⛶'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Center Play Button */}
                <View style={styles.centerControls}>
                  <TouchableOpacity
                    style={styles.skipButton}
                    onPress={() => handleSkip('backward')}
                  >
                    <Text style={styles.controlIcon}>⏮ -10s</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.playButton}
                    onPress={handlePlayPause}
                  >
                    <Text style={styles.playIcon}>
                      {isPlaying ? '⏸' : '▶'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.skipButton}
                    onPress={() => handleSkip('forward')}
                  >
                    <Text style={styles.controlIcon}>+30s ⏭</Text>
                  </TouchableOpacity>
                </View>

                {/* Bottom Controls */}
                <View style={styles.bottomControls}>
                  <View style={styles.progressContainer}>
                    <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${progress * 100}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.timeText}>{formatTime(duration)}</Text>
                  </View>

                  <View style={styles.bottomButtonsContainer}>
                    <TouchableOpacity onPress={handleMute}>
                      <Text style={styles.muteIcon}>
                        {isMuted ? '🔇' : '🔊'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Stream Selection Buttons */}
        <View style={styles.streamSelectorContainer}>
          <Text style={styles.sectionTitle}>Select Stream</Text>
          <View style={styles.streamButtonsRow}>
            {AVAILABLE_STREAMS.map((stream, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.streamButton,
                  currentStreamIndex === index && styles.streamButtonActive,
                ]}
                onPress={() => switchStream(index)}
              >
                <Text
                  style={[
                    styles.streamButtonText,
                    currentStreamIndex === index && styles.streamButtonTextActive,
                  ]}
                >
                  {stream.name.split(' ')[0]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Player Controls Info */}
        <View style={styles.infoContainer}>
          <Text style={styles.sectionTitle}>Player Controls</Text>
          <Text style={styles.infoText}>
            • Tap the video to toggle controls
          </Text>
          <Text style={styles.infoText}>
            • Play/Pause: Center button
          </Text>
          <Text style={styles.infoText}>
            • Skip: ±10s and +30s buttons
          </Text>
          <Text style={styles.infoText}>
            • Mute/Unmute: Speaker icon
          </Text>
          <Text style={styles.infoText}>
            • Fullscreen: Top right icon
          </Text>
          <Text style={styles.infoText}>
            • Seek: Progress bar (auto-updates every second)
          </Text>
        </View>

        {/* Back Button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => (navigation as any).navigate('WebView')}
        >
          <Text style={styles.backButtonText}>Back to WebView</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    flexGrow: 1,
  },
  videoTouchable: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
    position: 'relative',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  loadingText: {
    color: '#fff',
    marginTop: 10,
    fontSize: 14,
  },
  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'space-between',
    padding: 16,
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  streamTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  fullscreenIcon: {
    fontSize: 20,
    color: '#fff',
  },
  centerControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 30,
  },
  playButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playIcon: {
    fontSize: 28,
    color: '#fff',
  },
  skipButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  controlIcon: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  bottomControls: {
    gap: 8,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
    minWidth: 40,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#ef4444',
    borderRadius: 2,
  },
  bottomButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  muteIcon: {
    fontSize: 20,
    color: '#fff',
  },
  streamSelectorContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#fff',
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
  },
  streamButtonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  streamButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    alignItems: 'center',
  },
  streamButtonActive: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  streamButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
  },
  streamButtonTextActive: {
    color: '#fff',
  },
  infoContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    marginTop: 10,
  },
  infoText: {
    fontSize: 13,
    color: '#4b5563',
    marginBottom: 8,
    lineHeight: 20,
  },
  backButton: {
    marginHorizontal: 16,
    marginVertical: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#10b981',
    borderRadius: 8,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default VideoPlayerScreen;
