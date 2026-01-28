import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Modal,
    TextInput,
    ActivityIndicator,
    Alert,
    Dimensions,
    SafeAreaView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../constants/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const scale = (size) => (SCREEN_WIDTH / 375) * size;

const MealPlanScreen = ({ navigation }) => {
    const [mealPlans, setMealPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [newPlanName, setNewPlanName] = useState('');

    useEffect(() => {
        fetchMealPlans();
    }, []);

    const fetchMealPlans = async () => {
        try {
            setLoading(true);
            const response = await api.get('/meal-plans');
            setMealPlans(response.data.data.mealPlans || response.data.data || []);
        } catch (error) {
            console.error('Error fetching meal plans:', error);
        } finally {
            setLoading(false);
        }
    };

    const createMealPlan = async () => {
        if (!newPlanName.trim()) return;
        try {
            await api.post('/meal-plans', { name: newPlanName });
            setNewPlanName('');
            setModalVisible(false);
            fetchMealPlans();
        } catch (error) {
            console.error('Error creating meal plan:', error);
            Alert.alert('Error', 'Failed to create meal plan');
        }
    };

    const deleteMealPlan = async (id) => {
        try {
            await api.delete(`/meal-plans/${id}`);
            fetchMealPlans();
        } catch (error) {
            console.error('Error deleting meal plan:', error);
            Alert.alert('Error', 'Failed to delete meal plan');
        }
    };

    const renderPlanItem = ({ item }) => (
        <TouchableOpacity
            style={styles.planCard}
            onPress={() => navigation.navigate('MealPlanDetail', { id: item._id, name: item.name })}
        >
            <View style={styles.planInfo}>
                <Ionicons name="calendar" size={24} color="#223973" />
                <View style={styles.planDetails}>
                    <Text style={styles.planName}>{item.name}</Text>
                    <Text style={styles.planDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>
            </View>
            <View style={styles.planActions}>
                <TouchableOpacity onPress={() => deleteMealPlan(item._id)}>
                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                </TouchableOpacity>
                <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#223973" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Meal Plans</Text>
                <TouchableOpacity onPress={() => setModalVisible(true)}>
                    <Ionicons name="add-circle" size={28} color="#223973" />
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#223973" />
                </View>
            ) : mealPlans.length === 0 ? (
                <View style={styles.centerContainer}>
                    <Ionicons name="restaurant-outline" size={80} color="#E0E7FF" />
                    <Text style={styles.emptyText}>No meal plans found</Text>
                    <TouchableOpacity style={styles.createBtn} onPress={() => setModalVisible(true)}>
                        <Text style={styles.createBtnText}>Create Your First Plan</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={mealPlans}
                    keyExtractor={(item) => item._id}
                    renderItem={renderPlanItem}
                    contentContainerStyle={styles.listContent}
                />
            )}

            <Modal
                visible={modalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>New Meal Plan</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Plan Name (e.g. Weekly Diet)"
                            value={newPlanName}
                            onChangeText={setNewPlanName}
                            autoFocus
                        />
                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setModalVisible(false)}>
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalBtn, styles.confirmBtn]} onPress={createMealPlan}>
                                <Text style={styles.confirmBtnText}>Create</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
    backBtn: { padding: 5 },
    headerTitle: { fontSize: scale(18), fontWeight: 'bold', color: '#223973' },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
    emptyText: { fontSize: scale(16), color: '#999', marginTop: 15, textAlign: 'center' },
    createBtn: { backgroundColor: '#223973', paddingHorizontal: 25, paddingVertical: 12, borderRadius: 15, marginTop: 20 },
    createBtnText: { color: '#fff', fontWeight: 'bold' },
    listContent: { padding: 20 },
    planCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#F8F9FB',
        padding: 15,
        borderRadius: 18,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#E9ECEF'
    },
    planInfo: { flexDirection: 'row', alignItems: 'center', gap: 15 },
    planDetails: { gap: 2 },
    planName: { fontSize: scale(16), fontWeight: 'bold', color: '#333' },
    planDate: { fontSize: scale(12), color: '#999' },
    planActions: { flexDirection: 'row', alignItems: 'center', gap: 15 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { backgroundColor: '#fff', width: '80%', padding: 25, borderRadius: 25 },
    modalTitle: { fontSize: scale(18), fontWeight: 'bold', color: '#223973', marginBottom: 20 },
    input: { backgroundColor: '#F3F4F6', borderRadius: 12, padding: 15, fontSize: scale(14), marginBottom: 20 },
    modalButtons: { flexDirection: 'row', gap: 15 },
    modalBtn: { flex: 1, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
    cancelBtn: { backgroundColor: '#F3F4F6' },
    confirmBtn: { backgroundColor: '#223973' },
    cancelBtnText: { color: '#666', fontWeight: 'bold' },
    confirmBtnText: { color: '#fff', fontWeight: 'bold' }
});

export default MealPlanScreen;
