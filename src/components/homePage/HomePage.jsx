import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { collection, getDocs, doc, setDoc, deleteDoc } from "firebase/firestore";
import { auth, db } from "../../config/firebase";
import Modal from "../newEntry/NewEntry";
import ConfirmationModal from "../confirmationmodal/ConfirmationModal";
import "./homePage.css";
import Header from "../header/Header";
import ManageHabitsModal from "./ManageHabitsModal";
import AlertModal from "../alert/AlertModal";

const HomePage = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteMode, setIsDeleteMode] = useState(false);

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isManageHabitsOpen, setIsManageHabitsOpen] = useState(false);

  const [alertMessage, setAlertMessage] = useState("");
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const user = auth.currentUser;

  useEffect(() => {
    const fetchEvents = async () => {
      if (!user) return;
      try {
        const querySnapshot = await getDocs(collection(db, "users", user.uid, "journals"));
        const eventsFromFirestore = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          const date = doc.id; 
          if (data.entry || data.mood) { 
             eventsFromFirestore.push({
               id: date,
               title: data.entry || "Mood Log", 
               start: date,
               end: date,
               // Make events unclickable in delete mode if cleaner, otherwise handle in click
             });
          }
        });
        setEvents(eventsFromFirestore);
      } catch (error) {
        console.error("Error fetching events:", error);
      }
    };

    fetchEvents();
  }, [user]);

  const showAlert = (message) => {
    setAlertMessage(message);
    setIsAlertOpen(true);
  };

  const handleEventClick = (info) => {
    const eventDate = info.event.id; 
    
    if (isDeleteMode) {
      setSelectedDate(eventDate);
      setIsConfirmModalOpen(true);
    } else {
      navigate(`/journal/${eventDate}`);
    }
  };

  const handleDateClick = (info) => {
    if (isDeleteMode) return;

    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;

    if (info.dateStr > todayStr) {
      showAlert("You cannot create a journal entry for a future date.");
      return;
    }
    
    const existingEvent = events.find(e => e.start === info.dateStr);

    if (existingEvent) {
      showAlert("A journal entry already exists for this date. Click the event to view/edit.");
    } else {
      setSelectedDate(info.dateStr);
      setIsModalOpen(true);
    }
  };

  const handleSave = async (journalEntry) => {
    if (journalEntry && user) {
        try {
            await setDoc(doc(db, "users", user.uid, "journals", selectedDate), {
                entry: journalEntry,
                date: selectedDate,
                mood: "",
                notes: [],
                habits: [] 
            });

            setEvents((prevEvents) => [
                ...prevEvents,
                {
                id: selectedDate,
                title: journalEntry,
                start: selectedDate,
                end: selectedDate,
                },
            ]);
            setIsModalOpen(false);
            navigate(`/journal/${selectedDate}`);
        } catch (error) {
            console.error("Error creating entry:", error);
        }
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const toggleDeleteMode = () => {
    setIsDeleteMode(!isDeleteMode);
  };

  const handleDeleteEntry = async () => {
    if (selectedDate && user) {
      try {
          await deleteDoc(doc(db, "users", user.uid, "journals", selectedDate));
          
          setEvents((prevEvents) =>
            prevEvents.filter((event) => event.id !== selectedDate)
          );
          setIsConfirmModalOpen(false);
          setIsDeleteMode(false);
          showAlert(`Journal entry for ${selectedDate} deleted.`);
      } catch (error) {
          console.error("Error deleting entry:", error);
      }
    }
  };

  const handleCloseConfirmModal = () => {
    setIsConfirmModalOpen(false);
  };

  return (
    <div className="homepage">
      <Header />
      <div className="button-container">
        <button onClick={toggleDeleteMode} className="delete-button">
          {isDeleteMode ? "Cancel Delete" : "Delete Entry"}
        </button>
      </div>
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        customButtons={{
            manageHabits: {
                text: 'Manage Habits',
                click: () => setIsManageHabitsOpen(true),
            },
        }}
        headerToolbar={{
            left: 'title',
            center: '',
            right: 'manageHabits today prev,next' 
        }}
        events={events}
        eventClick={handleEventClick}
        dateClick={handleDateClick}
      />
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSave}
      />
      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={handleCloseConfirmModal}

        onConfirm={handleDeleteEntry}
      />
      <ManageHabitsModal
        isOpen={isManageHabitsOpen}
        onClose={() => setIsManageHabitsOpen(false)}
      />
      <AlertModal 
        isOpen={isAlertOpen}
        message={alertMessage}
        onClose={() => setIsAlertOpen(false)}
      />
    </div>
  );
};

export default HomePage;