import React, { useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Platform } from 'react-native';
import { Appbar, Searchbar, useTheme, Text, Surface } from 'react-native-paper';
import { useNotesStore } from '../store';
import NoteCard from '../components/NoteCard';
import FloatingActionButton from '../components/FAB';
import { initDatabase } from '../db/database';

const getStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  headerTitle: {
    fontWeight: '600',
  },
  searchContainer: {
    padding: 16,
    paddingTop: 0,
  },
  searchBar: {
    borderRadius: 50, // Fully rounded corners
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
    }),
  },
  listContainer: {
    paddingBottom: 100,
  },
  listContainerEmpty: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyCard: {
    padding: 32,
    borderRadius: 24,
    alignItems: 'center',
    maxWidth: 400,
    width: '100%',
  },
  emptyTitle: {
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    lineHeight: 20,
  },
});

const HomeScreen = ({ navigation }: any) => {
  const theme = useTheme();
  const styles = getStyles(theme);
  const { notes, loading, fetchNotes, deleteNote, togglePin } = useNotesStore();

  const [searchQuery, setSearchQuery] = React.useState('');
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    // Initialize the database when the app starts
    initDatabase();
    fetchNotes();
  }, []);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    fetchNotes().then(() => setRefreshing(false));
  }, [fetchNotes]);

  const handleAddNote = () => {
    navigation.navigate('EditNote', { noteId: null });
  };

  const handleEditNote = (id: number) => {
    navigation.navigate('EditNote', { noteId: id });
  };

  const handleDeleteNote = (id: number) => {
    deleteNote(id);
  };

  const handleTogglePin = (id: number) => {
    togglePin(id);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const filteredNotes = searchQuery
    ? notes.filter(
        note =>
          note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          note.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : notes;

  // Separate pinned and unpinned notes
  const pinnedNotes = filteredNotes.filter(note => note.isPinned);
  const unpinnedNotes = filteredNotes.filter(note => !note.isPinned);
  const sortedNotes = [...pinnedNotes, ...unpinnedNotes];

  const renderNote = ({ item, index }: { item: any; index: number }) => (
    <NoteCard
      note={item}
      onEdit={handleEditNote}
      onDelete={handleDeleteNote}
      onTogglePin={handleTogglePin}
      index={index}
    />
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Surface style={[styles.emptyCard, { backgroundColor: theme.colors.surfaceVariant }]} elevation={0}>
        <Text variant="headlineSmall" style={[styles.emptyTitle, { color: theme.colors.onSurfaceVariant }]}>
          📝
        </Text>
        <Text variant="titleMedium" style={[styles.emptyTitle, { color: theme.colors.onSurface }]}>
          {searchQuery ? 'No notes found' : 'No notes yet'}
        </Text>
        <Text variant="bodyMedium" style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
          {searchQuery 
            ? 'Try a different search term' 
            : 'Tap the + button to create your first note'}
        </Text>
      </Surface>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header 
        mode="center-aligned" 
        elevated={false}
        style={[styles.header, { backgroundColor: theme.colors.surface }]}
      >
        <Appbar.Content 
          title="PaperNotes" 
          titleStyle={styles.headerTitle}
        />
        <Appbar.Action 
          icon="cog-outline" 
          onPress={() => navigation.navigate('Settings')} 
        />
      </Appbar.Header>
      
      <View style={[styles.searchContainer, { backgroundColor: theme.colors.surface }]}>
        <Searchbar
          placeholder="Search notes..."
          onChangeText={handleSearch}
          value={searchQuery}
          style={[styles.searchBar, { backgroundColor: theme.colors.elevation.level2 }]}
          inputStyle={{ color: theme.colors.onSurface }}
          iconColor={theme.colors.onSurfaceVariant}
          elevation={0}
          mode="bar"
        />
      </View>
      
      <FlatList
        data={sortedNotes}
        renderItem={renderNote}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={[
          styles.listContainer,
          sortedNotes.length === 0 && styles.listContainerEmpty
        ]}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl 
            refreshing={loading || refreshing} 
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />
      
      <FloatingActionButton onPress={handleAddNote} />
    </View>
  );
};


export default HomeScreen;

