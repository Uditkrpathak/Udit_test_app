import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    Image,
    StyleSheet,
    ActivityIndicator,
    StatusBar,
    Dimensions,
    SafeAreaView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../constants/api';
import { useAuth } from '../hooks/useAuth';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const scale = (size) => (SCREEN_WIDTH / 375) * size;

const FavoritesScreen = ({ navigation }) => {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const { logout } = useAuth();

    useEffect(() => {
        fetchFavorites();
        const unsubscribe = navigation.addListener('focus', () => {
            fetchFavorites();
        });
        return unsubscribe;
    }, [navigation]);

    const fetchFavorites = async () => {
        try {
            setLoading(true);
            const response = await api.get('/users/favorites');
            setFavorites(response.data.data.recipes || response.data.data || []);
        } catch (error) {
            console.error('Error fetching favorites:', error);
        } finally {
            setLoading(false);
        }
    };

    const removeFavorite = async (recipeId) => {
        try {
            await api.delete(`/users/favorites/${recipeId}`);
            setFavorites(prev => prev.filter(item => item._id !== recipeId));
        } catch (error) {
            console.error('Error removing from favorites:', error);
        }
    };

    const renderFavoriteItem = ({ item }) => (
        <TouchableOpacity
            style={styles.recipeCard}
            onPress={() => navigation.navigate('RecipeDetail', { id: item._id })}
        >
            <Image source={{ uri: item.image || 'https://via.placeholder.com/150' }} style={styles.recipeImage} />
            <View style={styles.recipeInfo}>
                <View style={styles.cardHeader}>
                    <Text style={styles.cuisineText}>{item.cuisine}</Text>
                    <TouchableOpacity onPress={() => removeFavorite(item._id)}>
                        <Ionicons name="heart" size={24} color="#F2542D" />
                    </TouchableOpacity>
                </View>
                <Text style={styles.recipeTitle} numberOfLines={1}>{item.name}</Text>
                <View style={styles.recipeMeta}>
                    <View style={styles.metaItem}>
                        <Ionicons name="time-outline" size={14} color="#999" />
                        <Text style={styles.metaText}>{item.prepTimeMinutes + item.cookTimeMinutes} min</Text>
                    </View>
                    <View style={styles.dot} />
                    <View style={styles.metaItem}>
                        <Ionicons name="flash-outline" size={14} color="#999" />
                        <Text style={styles.metaText}>{item.caloriesPerServing || 0} kcal</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />

            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#223973" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Favourites</Text>
                <View style={styles.placeholder} />
            </View>

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#223973" />
                </View>
            ) : favorites.length === 0 ? (
                <View style={styles.centerContainer}>
                    <Ionicons name="heart-dislike-outline" size={80} color="#E0E7FF" />
                    <Text style={styles.emptyTitle}>No Favourites Yet</Text>
                    <Text style={styles.emptySubtitle}>Start exploring and save your favorite recipes here!</Text>
                    <TouchableOpacity
                        style={styles.exploreBtn}
                        onPress={() => navigation.navigate('Home')}
                    >
                        <Text style={styles.exploreBtnText}>Explore Recipes</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={favorites}
                    keyExtractor={(item) => item._id}
                    renderItem={renderFavoriteItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* Bottom Nav Placeholder (Match Home Screen height) */}
            <View style={{ height: 75 }} />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0'
    },
    backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
    headerTitle: { fontSize: scale(18), fontWeight: 'bold', color: '#223973' },
    placeholder: { width: 40 },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
    emptyTitle: { fontSize: scale(20), fontWeight: 'bold', color: '#223973', marginTop: 20 },
    emptySubtitle: { fontSize: scale(14), color: '#999', textAlign: 'center', marginTop: 10, lineHeight: 20 },
    exploreBtn: {
        backgroundColor: '#223973',
        paddingHorizontal: 30,
        paddingVertical: 12,
        borderRadius: 15,
        marginTop: 30,
        elevation: 4
    },
    exploreBtnText: { color: '#fff', fontWeight: 'bold', fontSize: scale(14) },
    listContent: { padding: 20 },
    recipeCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        marginBottom: 20,
        flexDirection: 'row',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        overflow: 'hidden'
    },
    recipeImage: { width: scale(110), height: scale(110) },
    recipeInfo: { flex: 1, padding: 12, justifyContent: 'center' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
    cuisineText: { fontSize: scale(10), color: '#999', textTransform: 'uppercase', fontWeight: '600' },
    recipeTitle: { fontSize: scale(16), fontWeight: 'bold', color: '#333', marginBottom: 8 },
    recipeMeta: { flexDirection: 'row', alignItems: 'center' },
    metaItem: { flexDirection: 'row', alignItems: 'center' },
    metaText: { fontSize: scale(11), color: '#777', marginLeft: 4 },
    dot: { width: 3, height: 3, backgroundColor: '#ccc', borderRadius: 1.5, marginHorizontal: 8 }
});

export default FavoritesScreen;
