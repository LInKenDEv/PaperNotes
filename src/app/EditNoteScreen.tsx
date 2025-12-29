import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, Platform, Pressable, Share } from 'react-native';
import { Appbar, TextInput, Switch, Button, Menu, useTheme, Text, Portal, Dialog, Chip, IconButton, Surface } from 'react-native-paper';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring,
  withTiming
} from 'react-native-reanimated';
import * as FileSystem from 'expo-file-system';
import ViewShot from "react-native-view-shot";
import { useNotesStore } from '../store';
import { Note } from '../store/notesStore';
import Markdown from 'react-native-markdown-display';
import { extractTags } from '../utils/markdown';

const EditNoteScreen = ({ route, navigation }: any) => {
  const theme = useTheme();
  const styles = getStyles(theme);
  const { noteId } = route.params || {};
  const { getNoteById, createNote, updateNote } = useNotesStore();
  const viewShotRef = useRef<ViewShot>(null);
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [colorTag, setColorTag] = useState('#FFFFFF');
  const [isPreview, setIsPreview] = useState(false);
  const [colorDialogVisible, setColorDialogVisible] = useState(false);
  const [shareMenuVisible, setShareMenuVisible] = useState(false);
  const [note, setNote] = useState<Note | null>(null);
  const [tags, setTags] = useState<string[]>([]);

  // Animation values
  const fadeIn = useSharedValue(0);
  const slideUp = useSharedValue(20);

  // Enhanced color palette with better colors
  const colorOptions = [
    { name: 'Default', value: '#FFFFFF', icon: '⚪' },
    { name: 'Coral', value: '#FF6B6B', icon: '🔴' },
    { name: 'Peach', value: '#FFB088', icon: '🟠' },
    { name: 'Sunset', value: '#FFA07A', icon: '🟠' },
    { name: 'Honey', value: '#FFD93D', icon: '🟡' },
    { name: 'Mint', value: '#6BCB77', icon: '🟢' },
    { name: 'Sage', value: '#95E1D3', icon: '🟢' },
    { name: 'Sky', value: '#89CFF0', icon: '🔵' },
    { name: 'Ocean', value: '#4D96FF', icon: '🔵' },
    { name: 'Lavender', value: '#C5A3FF', icon: '🟣' },
    { name: 'Purple', value: '#B388EB', icon: '🟣' },
    { name: 'Rose', value: '#FFB6D9', icon: '🌸' },
    { name: 'Blush', value: '#FFE5EC', icon: '🌸' },
    { name: 'Sand', value: '#F4E4C1', icon: '🟤' },
    { name: 'Slate', value: '#B8B8D1', icon: '⚫' },
    { name: 'Charcoal', value: '#5F6F94', icon: '⚫' },
  ];

  useEffect(() => {
    if (noteId) {
      loadNote();
    }
    
    // Entrance animation
    fadeIn.value = withTiming(1, { duration: 400 });
    slideUp.value = withSpring(0, { damping: 15 });
  }, [noteId]);

  const handleShareAsText = async () => {
    try {
      await Share.share({
        message: `${title}\n\n${content}`,
      });
    } catch (error) {
      console.error('Error sharing note as text:', error);
    }
  };

  const handleShareAsPicture = async () => {
    try {
      if (viewShotRef.current && viewShotRef.current.capture) {
        const uri = await viewShotRef.current.capture();
        await Share.share({
          url: uri,
          title: title,
        });
      }
    } catch (error) {
      console.error('Error sharing note as picture:', error);
    }
  };

  const handleExportAsMarkdown = async () => {
    const fileUri = FileSystem.documentDirectory + `${title.replace(/\s/g, '_')}.md`;
    try {
      await FileSystem.writeAsStringAsync(fileUri, content);
      console.log('Exported as Markdown:', fileUri);
      // You can add a snackbar or toast to notify the user
    } catch (error) {
      console.error('Error exporting as Markdown:', error);
    }
  };

  const handleExportAsJson = async () => {
    const fileUri = FileSystem.documentDirectory + `${title.replace(/\s/g, '_')}.json`;
    const noteData = {
      title,
      content,
      isPinned,
      colorTag,
      createdAt: note?.createdAt,
      updatedAt: note?.updatedAt,
    };
    try {
      await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(noteData, null, 2));
      console.log('Exported as JSON:', fileUri);
      // You can add a snackbar or toast to notify the user
    } catch (error) {
      console.error('Error exporting as JSON:', error);
    }
  };

  const handleExportCustom = () => {
    // Implement your custom export logic here
    console.log('Export Custom');
  };

  const loadNote = async () => {
    const loadedNote = await getNoteById(noteId);
    if (loadedNote) {
      setNote(loadedNote);
      setTitle(loadedNote.title);
      setContent(loadedNote.content);
      setIsPinned(loadedNote.isPinned);
      setColorTag(loadedNote.colorTag);
      setTags(extractTags(loadedNote.content));
    }
  };

  const handleSave = async () => {
    if (!title.trim() && !content.trim()) {
      return; // Don't save empty notes
    }

    const noteData = {
      title: title.trim() || 'Untitled',
      content,
      isPinned,
      colorTag,
    };

    if (noteId) {
      await updateNote({
        ...note!,
        ...noteData,
      });
    } else {
      await createNote(noteData);
    }

    navigation.goBack();
  };

  const handleContentChange = (text: string) => {
    setContent(text);
    setTags(extractTags(text));
  };

  const handleColorSelect = (color: string) => {
    setColorTag(color);
    setColorDialogVisible(false);
  };

  const isLightColor = (color: string) => {
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 155;
  };

  const renderMarkdown = () => {
    if (!content.trim()) {
      return (
        <View style={styles.emptyPreview}>
          <Text style={{ color: theme.colors.onSurfaceVariant }}>
            Start typing to see your markdown preview...
          </Text>
        </View>
      );
    }
    
    return (
      <Markdown
        style={{
          body: {
            color: theme.colors.onSurface,
          },
          heading1: {
            fontSize: 28,
            fontWeight: 'bold',
            marginTop: 16,
            marginBottom: 8,
            color: theme.colors.onSurface,
          },
          heading2: {
            fontSize: 24,
            fontWeight: 'bold',
            marginTop: 12,
            marginBottom: 6,
            color: theme.colors.onSurface,
          },
          heading3: {
            fontSize: 20,
            fontWeight: '600',
            marginTop: 10,
            marginBottom: 4,
            color: theme.colors.onSurface,
          },
          strong: {
            fontWeight: 'bold',
          },
          em: {
            fontStyle: 'italic',
          },
          code_inline: {
            backgroundColor: theme.colors.surfaceVariant,
            padding: 4,
            borderRadius: 4,
            fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
          },
          code_block: {
            backgroundColor: theme.colors.surfaceVariant,
            padding: 12,
            borderRadius: 8,
            fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
          },
          list_item: {
            marginBottom: 4,
          },
          link: {
            color: theme.colors.primary,
          },
        }}
      >
        {content}
      </Markdown>
    );
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: fadeIn.value,
      transform: [{ translateY: slideUp.value }],
    };
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header 
        mode="center-aligned" 
        elevated={true}
        style={{ backgroundColor: theme.colors.surface }}
      >
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={noteId ? "Edit Note" : "New Note"} />
        <Menu
          visible={shareMenuVisible}
          onDismiss={() => setShareMenuVisible(false)}
          anchor={
            <Appbar.Action icon="share-variant" onPress={() => setShareMenuVisible(true)} />
          }>
          <Menu.Item onPress={() => handleShareAsText()} title="Share as Text" />
          <Menu.Item onPress={() => handleShareAsPicture()} title="Share as Picture" />
          <Menu.Item onPress={() => handleExportAsMarkdown()} title="Export as Markdown" />
          <Menu.Item onPress={() => handleExportAsJson()} title="Export as JSON" />
          <Menu.Item onPress={() => handleExportCustom()} title="Export Custom" />
        </Menu>
        <Appbar.Action icon="content-save" onPress={handleSave} />
      </Appbar.Header>

      <Animated.ScrollView style={[styles.scrollView, animatedStyle]} showsVerticalScrollIndicator={false}>
        {/* Title Input */}
        <View style={styles.section}>
          <TextInput
            label="Title"
            value={title}
            onChangeText={setTitle}
            style={styles.titleInput}
            mode="outlined"
            outlineStyle={{ borderRadius: 12 }}
            placeholder="Enter note title..."
          />
        </View>

        {/* Toolbar */}
        <View style={styles.toolbar}>
          <Button 
            mode={isPreview ? "contained" : "outlined"}
            onPress={() => setIsPreview(!isPreview)}
            style={styles.toolbarButton}
            icon={isPreview ? "eye" : "eye-outline"}
            compact={true}
          >
            {isPreview ? "Edit" : "Preview"}
          </Button>
          
          <Button 
            mode="outlined"
            onPress={() => setColorDialogVisible(true)}
            style={styles.toolbarButton}
            icon="palette"
            compact={true}
          >
            <View style={[styles.colorIndicator, { backgroundColor: colorTag }]} />
          </Button>
          
          <View style={styles.pinContainer}>
            <IconButton
              icon={isPinned ? "pin" : "pin-outline"}
              size={20}
              iconColor={isPinned ? theme.colors.primary : theme.colors.onSurfaceVariant}
              onPress={() => setIsPinned(!isPinned)}
            />
          </View>
        </View>

        {/* Content Area */}
        {isPreview ? (
          <ViewShot ref={viewShotRef} options={{ fileName: "PaperNote", format: "jpg", quality: 0.9 }}>
            <Surface style={[styles.previewContainer, { backgroundColor: theme.colors.surface }]} elevation={1}>
              {renderMarkdown()}
            </Surface>
          </ViewShot>
        ) : (
          <View style={styles.section}>
            <TextInput
              label="Content"
              value={content}
              onChangeText={handleContentChange}
              style={styles.contentInput}
              multiline={true}
              mode="outlined"
              outlineStyle={{ borderRadius: 12 }}
              textAlignVertical="top"
              numberOfLines={15}
              placeholder="Start writing... (Markdown supported)"
            />

            <View style={styles.noteMetaContainer}>
              <Text style={styles.noteMetaText}>
                {content.length} characters, {content.split(/\s+/).filter(Boolean).length} words
              </Text>
              {note && (
                <Text style={styles.noteMetaText}>
                  Last updated: {new Date(note.updatedAt).toLocaleString()}
                </Text>
              )}
            </View>

            {tags.length > 0 && (
              <View style={styles.tagsContainer}>
                <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 8 }}>
                  Tags
                </Text>
                <View style={styles.tagsRow}>
                  {tags.map((tag, index) => (
                    <Chip
                      key={index}
                      mode="outlined"
                      style={styles.tagChip}
                      textStyle={{ fontSize: 12 }}
                    >
                      #{tag}
                    </Chip>
                  ))}
                </View>
              </View>
            )}
          </View>
        )}
      </Animated.ScrollView>

      {/* Color Picker Dialog */}
      <Portal>
        <Dialog 
          visible={colorDialogVisible} 
          onDismiss={() => setColorDialogVisible(false)}
          style={styles.colorDialog}
        >
          <Dialog.Title>Choose Color</Dialog.Title>
          <Dialog.ScrollArea>
            <ScrollView contentContainerStyle={styles.colorGrid}>
              {colorOptions.map((color, index) => (
                <Pressable
                  key={index}
                  onPress={() => handleColorSelect(color.value)}
                  style={styles.colorOptionContainer}
                >
                  <Surface
                    style={[
                      styles.colorOption,
                      { backgroundColor: color.value },
                      colorTag === color.value && styles.selectedColor
                    ]}
                    elevation={colorTag === color.value ? 4 : 1}
                  >
                    {colorTag === color.value && (
                      <IconButton
                        icon="check"
                        size={20}
                        iconColor={isLightColor(color.value) ? '#000' : '#FFF'}
                        style={styles.checkIcon}
                      />
                    )}
                  </Surface>
                  <Text 
                    variant="bodySmall" 
                    style={[styles.colorName, { color: theme.colors.onSurface }]}
                  >
                    {color.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={() => setColorDialogVisible(false)}>Done</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const getStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  titleInput: {
    backgroundColor: 'transparent',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  toolbarButton: {
    borderRadius: 20,
  },
  colorIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.2)',
    marginLeft: 4,
  },
  pinContainer: {
    marginLeft: 'auto',
  },
  contentInput: {
    backgroundColor: 'transparent',
    minHeight: 300,
  },
  previewContainer: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    minHeight: 300,
  },
  emptyPreview: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  tagsContainer: {
    marginTop: 16,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagChip: {
    height: 28,
  },
  noteMetaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  noteMetaText: {
    fontSize: 12,
    color: theme.colors.onSurfaceVariant,
  },
  colorDialog: {
    maxHeight: '80%',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
    gap: 16,
    justifyContent: 'center',
  },
  colorOptionContainer: {
    alignItems: 'center',
    width: 70,
  },
  colorOption: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedColor: {
    borderColor: '#000',
    borderWidth: 3,
  },
  checkIcon: {
    margin: 0,
  },
  colorName: {
    marginTop: 4,
    fontSize: 11,
    textAlign: 'center',
  },
});

export default EditNoteScreen;
