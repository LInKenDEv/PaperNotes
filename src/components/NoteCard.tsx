import React, { useEffect } from 'react';
import { View, StyleSheet, Pressable, Platform } from 'react-native';
import { Card, Text, IconButton, useTheme, Surface } from 'react-native-paper';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming,
  interpolate,
  Extrapolate
} from 'react-native-reanimated';
import { Note } from '../store';
import { getNotePreview } from '../utils/markdown';

interface NoteCardProps {
  note: Note;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onTogglePin: (id: number) => void;
  index?: number;
}

const NoteCard: React.FC<NoteCardProps> = ({ note, onEdit, onDelete, onTogglePin, index = 0 }) => {
  const theme = useTheme();
  const styles = getStyles(theme);
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  
  useEffect(() => {
    // Staggered entrance animation
    const delay = index * 50; // 50ms delay between each card
    
    setTimeout(() => {
      scale.value = withSpring(1, {
        damping: 15,
        stiffness: 100,
      });
      opacity.value = withTiming(1, { duration: 300 });
    }, delay);
  }, []);
  
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { 
          translateY: interpolate(
            scale.value,
            [0, 1],
            [20, 0],
            Extrapolate.CLAMP
          )
        }
      ],
      opacity: opacity.value,
    };
  });
  
  const handleEdit = () => {
    onEdit(note.id);
  };

  const handleDelete = () => {
    // Scale down animation before delete
    scale.value = withSpring(0.8, { damping: 10 });
    opacity.value = withTiming(0, { duration: 200 });
    setTimeout(() => onDelete(note.id), 200);
  };

  const handleTogglePin = () => {
    // Bounce animation on pin toggle
    scale.value = withSpring(1.05, { damping: 10 });
    setTimeout(() => {
      scale.value = withSpring(1, { damping: 15 });
    }, 100);
    onTogglePin(note.id);
  };

  // Determine if the color is light or dark for text contrast
  const isLightColor = (color: string) => {
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 155;
  };

  const cardColor = note.colorTag || theme.colors.surface;
  const textColor = isLightColor(cardColor) ? theme.colors.onSurface : '#FFFFFF';
  const subtleTextColor = isLightColor(cardColor) ? theme.colors.onSurfaceVariant : 'rgba(255, 255, 255, 0.7)';

  return (
    <Animated.View style={animatedStyle}>
      <Pressable onPress={handleEdit}>
        <Surface 
          style={[
            styles.card,
            { 
              backgroundColor: cardColor,
              shadowColor: theme.colors.shadow,
            }
          ]}
          elevation={note.isPinned ? 4 : 2}
        >
          <View style={styles.cardContent}>
            {/* Header with title and pin button */}
            <View style={styles.header}>
              <View style={styles.titleContainer}>
                {note.isPinned && (
                  <IconButton
                    icon="pin"
                    size={16}
                    iconColor={theme.colors.primary}
                    style={styles.pinIndicator}
                  />
                )}
                <Text 
                  variant="titleMedium" 
                  style={[
                    styles.title, 
                    { color: textColor }
                  ]}
                  numberOfLines={2}
                >
                  {note.title || 'Untitled Note'}
                </Text>
              </View>
              <IconButton
                icon={note.isPinned ? "pin" : "pin-outline"}
                size={20}
                iconColor={note.isPinned ? theme.colors.primary : subtleTextColor}
                onPress={handleTogglePin}
                style={styles.pinButton}
              />
            </View>
            
            {/* Content preview */}
            <Text 
              variant="bodyMedium" 
              style={[
                styles.content, 
                { color: subtleTextColor }
              ]}
              numberOfLines={4}
            >
              {getNotePreview(note.content) || 'No content'}
            </Text>
            
            {/* Footer with date and actions */}
            <View style={styles.footer}>
              <View style={styles.noteMeta}>
                <Text 
                  variant="bodySmall" 
                  style={[
                    styles.date, 
                    { color: subtleTextColor }
                  ]}
                >
                  {new Date(note.createdAt).toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric',
                    year: new Date(note.createdAt).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
                  })}
                </Text>
                <Text style={[styles.dot, { color: subtleTextColor }]}>•</Text>
                <Text style={[styles.noteStats, { color: subtleTextColor }]}>
                  {note.content.length} chars
                </Text>
              </View>
              
              <View style={styles.actions}>
                <IconButton
                  icon="pencil-outline"
                  size={18}
                  iconColor={subtleTextColor}
                  onPress={handleEdit}
                  style={styles.actionButton}
                />
                <IconButton
                  icon="delete-outline"
                  size={18}
                  iconColor={theme.colors.error}
                  onPress={handleDelete}
                  style={styles.actionButton}
                />
              </View>
            </View>
          </View>
        </Surface>
      </Pressable>
    </Animated.View>
  );
};

const getStyles = (theme: any) => StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 16,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  cardContent: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pinIndicator: {
    margin: 0,
    marginRight: -8,
  },
  title: {
    flex: 1,
    fontWeight: '600',
    lineHeight: 24,
  },
  content: {
    marginBottom: 12,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  noteMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  date: {
    fontSize: 12,
  },
  dot: {
    fontSize: 12,
    marginHorizontal: 4,
  },
  noteStats: {
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: -8,
  },
  actionButton: {
    margin: 0,
  },
  pinButton: {
    margin: 0,
    marginTop: -8,
    marginRight: -8,
  },
});

export default NoteCard;
