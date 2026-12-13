import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/constants/theme';
import { faqs } from '@/features/landing/content';
import { CenteredHeading, Container, Reveal } from './primitives';

export function Faq() {
  return (
    <View style={styles.block}>
      <Container>
        <Reveal variant="up">
          <CenteredHeading eyebrow="FAQ" title="Pertanyaan yang sering ditanya" />
        </Reveal>
        <View style={styles.list}>
          {faqs.map((item, index) => (
            <Reveal
              key={item.q}
              variant="up"
              delay={index * 80}
              style={[styles.item, index < faqs.length - 1 && styles.itemDivider]}
            >
              <Text style={styles.question}>{item.q}</Text>
              <Text style={styles.answer}>{item.a}</Text>
            </Reveal>
          ))}
        </View>
      </Container>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { backgroundColor: colors.bg, paddingVertical: 64 },
  list: { width: '100%', maxWidth: 820, alignSelf: 'center' },
  item: { paddingVertical: 18 },
  itemDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  question: { fontFamily: fonts.semiBold, fontSize: 17, color: colors.ink },
  answer: { marginTop: 8, fontFamily: fonts.regular, fontSize: 14, lineHeight: 22, color: colors.muted },
});
