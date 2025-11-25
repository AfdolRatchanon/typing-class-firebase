import { User, Classroom, Assignment, TypingResult } from '../types';
import { db } from './firebase';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';

import { languages, DATA_VERSION } from '../data';

// Helper to remove undefined values for Firestore
const sanitize = (data: any) => JSON.parse(JSON.stringify(data));

// Seed Data constant
const SEED_ASSIGNMENTS: Assignment[] = [
  // --- Thai Lessons ---
  {
    id: 'th_basics_1',
    title: 'แบบฝึกที่ 1: แป้นเหย้า (Home Row)',
    category: 'พื้นฐาน (Basics)',
    content: 'ฟ ห ก ด ่ า ส ว ฟหกด ่าสว ดกหฟ วส่า ฟหกด่าสว',
    classId: 'public',
    language: 'th',
    difficulty: 'easy',
    type: 'lesson'
  },
  {
    id: 'th_basics_2',
    title: 'แบบฝึกที่ 2: การผสมคำแป้นเหย้า',
    category: 'พื้นฐาน (Basics)',
    content: 'กากา ดาหา สวกก หกด สวหา กาฟ กาก สดใส กัดฟัน หากด',
    classId: 'public',
    language: 'th',
    difficulty: 'easy',
    type: 'lesson'
  },
  {
    id: 'th_shift_1',
    title: 'แบบฝึกที่ 3: แป้นยกและวรรณยุกต์',
    category: 'อักษรบน (Shift Keys)',
    content: 'โ๊ะ โอ๊ะ เอ๊ะ อู๊ย ฤๅ ฆ่า ศึก ษมา ศาลา ฬอ จุฬา',
    classId: 'public',
    language: 'th',
    difficulty: 'medium',
    type: 'lesson'
  },
  {
    id: 'th_sentence_1',
    title: 'แบบฝึกที่ 4: ประโยคสั้น',
    category: 'ประโยค (Sentences)',
    content: 'การฝึกพิมพ์ดีดช่วยให้ทำงานได้เร็วขึ้น ฉันชอบกินข้าวมันไก่มาก',
    classId: 'public',
    language: 'th',
    difficulty: 'medium',
    type: 'lesson'
  },

  // --- Exam Example ---
  {
    id: 'th_final_exam',
    title: 'สอบปลายภาค: พิมพ์ไทยเบื้องต้น',
    category: 'การสอบ (Examinations)',
    content: 'การพิมพ์สัมผัสที่มีประสิทธิภาพต้องอาศัยการฝึกฝนอย่างสม่ำเสมอ ผู้เรียนควรวางนิ้วให้ถูกต้องตามตำแหน่งแป้นเหย้า และพยายามไม่มองแป้นพิมพ์ขณะพิมพ์ เพื่อสร้างความจำของกล้ามเนื้อ',
    classId: 'public',
    language: 'th',
    difficulty: 'hard',
    type: 'exam',
    timeLimit: 2, // 2 minutes
    passingScore: 90, // 90% accuracy
    gradingCriteria: 'ต้องทำความแม่นยำให้ได้มากกว่า 90% ภายในเวลา 2 นาที'
  },

  // --- English Lessons ---
  {
    id: 'en_basics_1',
    title: 'Lesson 1: Home Row',
    category: 'Basics',
    content: 'a s d f j k l ; asdf jkl; sad fad dad lad flask',
    classId: 'public',
    language: 'en',
    difficulty: 'easy',
    type: 'lesson'
  },
  {
    id: 'en_basics_2',
    title: 'Lesson 2: Top Row (QWERTY)',
    category: 'Basics',
    content: 'q w e r t y u i o p quiet write tree you poor',
    classId: 'public',
    language: 'en',
    difficulty: 'easy',
    type: 'lesson'
  },
  {
    id: 'en_shift_1',
    title: 'Lesson 3: Capital Letters',
    category: 'Shift Keys',
    content: 'The Quick Brown Fox Jumps Over The Lazy Dog',
    classId: 'public',
    language: 'en',
    difficulty: 'medium',
    type: 'lesson'
  },
  {
    id: 'en_sentence_1',
    title: 'Lesson 4: Common Sentences',
    category: 'Sentences',
    content: 'Technology is best when it brings people together. Practice makes perfect.',
    classId: 'public',
    language: 'en',
    difficulty: 'medium',
    type: 'lesson'
  }
];

export const StorageService = {
  // --- Initialization ---
  seedData: async () => {
    try {
      const assignmentsRef = db.collection('assignments');
      const examsRef = db.collection('exams');
      const metadataRef = db.collection('system').doc('metadata');

      // Check current version
      const metadataDoc = await metadataRef.get();
      const currentVersion = metadataDoc.exists ? metadataDoc.data()?.version || 0 : 0;

      console.log(`Checking Data Version: Current=${currentVersion}, Target=${DATA_VERSION}`);

      if (currentVersion < DATA_VERSION) {
        console.log(`Migrating Data from v${currentVersion} to v${DATA_VERSION}...`);
        let batch = db.batch();
        let count = 0;

        // 1. Migrate Languages Data
        for (const lang of languages) {
          const langCode = lang.id === 'thai' ? 'th' : 'en';

          for (const unit of lang.units) {
            for (const session of unit.sessions) {
              let levelOrder = 1;
              for (const level of session.levels) {
                const assignment: Assignment = {
                  id: level.id,
                  title: level.name,
                  category: unit.name, // Keep for backward compatibility
                  subCategory: session.name, // Map Session Name to Sub-Category
                  content: level.text,
                  classId: 'public',
                  language: langCode as 'th' | 'en',
                  difficulty: 'easy', // Default
                  type: 'lesson',
                  timeLimit: level.timeLimit ? level.timeLimit / 60 : undefined, // Convert seconds to minutes

                  // Hierarchy
                  unitId: unit.id,
                  unitName: unit.name,
                  sessionId: session.id,
                  sessionName: session.name,
                  order: levelOrder++
                };

                const docRef = assignmentsRef.doc(assignment.id);
                batch.set(docRef, sanitize(assignment));
                count++;

                if (count % 400 === 0) {
                  await batch.commit();
                  console.log(`Committed ${count} items...`);
                  batch = db.batch();
                }
              }
            }
          }
        }

        // 2. Add SEED_ASSIGNMENTS (Exams/Extras)
        for (const item of SEED_ASSIGNMENTS) {
          const docRef = item.type === 'exam' ? examsRef.doc(item.id) : assignmentsRef.doc(item.id);
          batch.set(docRef, sanitize(item));
          count++;
          if (count % 400 === 0) {
            await batch.commit();
            batch = db.batch();
          }
        }

        // 3. Update Version
        batch.set(metadataRef, { version: DATA_VERSION });

        await batch.commit();
        console.log("Data migration completed successfully.");
      } else {
        console.log("Data is up to date. Skipping migration.");
      }
    } catch (error) {
      console.error("Error seeding data:", error);
    }
  },

  // --- Users ---
  getUsers: async (): Promise<User[]> => {
    const querySnapshot = await db.collection('users').get();
    return querySnapshot.docs.map(doc => doc.data() as User);
  },

  updateUser: async (user: User): Promise<void> => {
    await db.collection('users').doc(user.id).set(sanitize(user), { merge: true });
  },

  // --- Classes ---
  getClasses: async (): Promise<Classroom[]> => {
    const querySnapshot = await db.collection('classes').get();
    return querySnapshot.docs.map(doc => doc.data() as Classroom);
  },

  saveClass: async (cls: Classroom) => {
    await db.collection('classes').doc(cls.id).set(sanitize(cls));
  },

  deleteClass: async (id: string) => {
    await db.collection('classes').doc(id).delete();
  },

  joinClass: async (studentId: string, inviteCode: string): Promise<boolean> => {
    const querySnapshot = await db.collection('classes').where('inviteCode', '==', inviteCode).get();

    if (!querySnapshot.empty) {
      const clsDoc = querySnapshot.docs[0];
      const clsData = clsDoc.data() as Classroom;

      if (!clsData.studentIds.includes(studentId)) {
        await db.collection('classes').doc(clsDoc.id).update({
          studentIds: firebase.firestore.FieldValue.arrayUnion(studentId)
        });
      }
      return true;
    }
    return false;
  },

  // --- Assignments & Exams ---
  getAssignments: async (): Promise<Assignment[]> => {
    const [asgSnap, examSnap] = await Promise.all([
      db.collection('assignments').get(),
      db.collection('exams').get()
    ]);

    const asgs = asgSnap.docs.map(doc => doc.data() as Assignment);
    const exams = examSnap.docs.map(doc => doc.data() as Assignment);

    return [...asgs, ...exams];
  },

  getAssignment: async (id: string): Promise<Assignment | null> => {
    // Try finding in all collections
    const collections = ['assignments', 'exams', 'class_assignments'];
    for (const col of collections) {
      const doc = await db.collection(col).doc(id).get();
      if (doc.exists) return doc.data() as Assignment;
    }
    return null;
  },

  getClassAssignments: async (classId: string): Promise<Assignment[]> => {
    const querySnapshot = await db.collection('class_assignments')
      .where('classId', '==', classId)
      .get();

    const classAsgs = querySnapshot.docs.map(doc => doc.data() as Assignment);

    // Merge with master content
    const mergedAsgs = await Promise.all(classAsgs.map(async (asg) => {
      if (asg.originalAssignmentId) {
        // Try to fetch master content
        // Optimization: In a real app, we'd batch fetch these or cache them.
        // For now, individual fetches are acceptable given low volume.
        const masterDoc = await db.collection('assignments').doc(asg.originalAssignmentId).get();
        if (masterDoc.exists) {
          const master = masterDoc.data() as Assignment;
          return {
            ...master, // Base content
            ...asg,    // Override with class specific (dates, id, etc.)
            content: master.content // Ensure content comes from master
          };
        }
        // Fallback: If master not found (deleted?), return as is (might be broken but better than crashing)
        return asg;
      }
      return asg;
    }));

    return mergedAsgs;
  },

  saveAssignment: async (asg: Assignment) => {
    let targetCollection = 'assignments';
    if (asg.type === 'exam') targetCollection = 'exams';
    if (asg.type === 'class_assignment') targetCollection = 'class_assignments';

    // Save to correct collection
    await db.collection(targetCollection).doc(asg.id).set(sanitize(asg));

    // Ensure it's removed from other collections (in case type changed)
    const collectionsToCheck = ['assignments', 'exams', 'class_assignments'].filter(c => c !== targetCollection);
    await Promise.all(collectionsToCheck.map(col => db.collection(col).doc(asg.id).delete()));
  },

  deleteAssignment: async (id: string) => {
    // Try deleting from all collections to ensure cleanup
    await Promise.all([
      db.collection('assignments').doc(id).delete(),
      db.collection('exams').doc(id).delete(),
      db.collection('class_assignments').doc(id).delete()
    ]);
  },

  // --- Stats ---
  getStats: async (): Promise<TypingResult[]> => {
    const querySnapshot = await db.collection('stats').get();
    return querySnapshot.docs.map(doc => doc.data() as TypingResult);
  },

  saveStat: async (stat: TypingResult) => {
    await db.collection('stats').doc(stat.id).set(sanitize(stat));
  },

  getStatsByUser: async (userId: string): Promise<TypingResult[]> => {
    const querySnapshot = await db.collection('stats').where('userId', '==', userId).get();
    return querySnapshot.docs.map(doc => doc.data() as TypingResult);
  }
};
