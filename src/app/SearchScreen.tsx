import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Platform } from 'react-native';
import { Appbar, Searchbar, useTheme, Text, Surface } from 'react-native-paper';
import { useNotesStore } from '../store';
import NoteCard from '../components/NoteCard';

const SearchScreen = ({ navigation }: any) => {
  const theme = useTheme();
  const { searchNotes, notes, deleteNote, togglePin } = useNotesStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults(notes);
    } else {
      handleSearch(searchQuery);
    }
  }, [searchQuery, notes]);

  const handleSearch = async (query: string) => {
    if (query.trim() === '') {
      setSearchResults(notes);
      return;
    }
    
    const results = await searchNotes(query);
    setSearchResults(results);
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
        <Text variant="headlineSmall" style={styles.emptyIcon}>
          🔍
        </Text>
        <Text variant="titleMedium" style={[styles.emptyTitle, { color: theme.colors.onSurface }]}>
          {searchQuery ? 'No results found' : 'Search your notes'}
        </Text>
        <Text variant="bodyMedium" style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
          {searchQuery 
            ? 'Try different keywords or check your spelling' 
            : 'Enter keywords to find your notes'}
        </Text>
      </Surface>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header 
        mode="center-aligned" 
        elevated={true}
        style={{ backgroundColor: theme.colors.surface }}
      >
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Search Notes" />
      </Appbar.Header>
      
      <Searchbar
        placeholder="Search by title, content, or tags..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={[styles.searchBar, { backgroundColor: theme.colors.elevation.level2 }]}
        inputStyle={{ color: theme.colors.onSurface }}
        iconColor={theme.colors.onSurfaceVariant}
        elevation={0}
        autoFocus={true}
        mode="bar"
      />
      
      <FlatList
        data={searchResults}
        renderItem={renderNote}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={[
          styles.listContainer,
          searchResults.length === 0 && styles.listContainerEmpty
        ]}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchBar: {
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 28,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
    }),
  },
  listContainer: {
    paddingBottom: 16,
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
  emptyIcon: {
    marginBottom: 8,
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

export default SearchScreen;
